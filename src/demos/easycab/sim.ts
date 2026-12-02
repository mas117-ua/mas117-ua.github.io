/**
 * Simulación de EasyCab en el navegador. Simplificada (un solo proceso), pero con:
 *  - el mapa y las localizaciones reales (city_map.json y EC_locations.json),
 *  - el movimiento de move_towards() de EC_DE.py: cada paso avanza 1 casilla en X y en Y a la vez,
 *  - los topics de Kafka reales y el formato de taxi_updates (token + payload cifrado con AES-GCM),
 *  - las incidencias: sensor (EC_S, parada de 3 s) y temperatura crítica (EC_CTC, vuelta a la base).
 */
type Pos = [number, number];
type Taxi = { id: string; pos: Pos; target: Pos | null; state: 'libre' | 'a_cliente' | 'con_cliente' | 'base'; client: Client | null; pausedUntil: number };
type Client = { id: string; pos: Pos; dest: string; picked: boolean; done: boolean };

const SIZE = 20;
const LOCATIONS: Record<string, Pos> = { A: [5, 3], B: [15, 4], C: [5, 15] }; // EC_locations.json ("fila,columna")
const BASE: Pos = [0, 0];
const TOPIC_COLOR: Record<string, string> = {
  service_requests: '#7c3aed', taxi_assignments: '#2563eb', taxi_updates: '#0d9488', service_responses: '#16a34a',
  sensor_updates: '#d97706', traffic_updates: '#dc2626', taxi_commands: '#db2777',
};

export function initEasyCab(root: HTMLElement) {
  const t = JSON.parse(root.dataset.t!) as Record<string, string>;
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const log = root.querySelector<HTMLElement>('[data-log]')!;
  const decrypt = root.querySelector<HTMLInputElement>('[data-decrypt]')!;
  const ctcBtn = root.querySelector<HTMLButtonElement>('[data-ctc]')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const taxis: Taxi[] = [
    { id: '1', pos: [10, 10], target: null, state: 'libre', client: null, pausedUntil: 0 },
    { id: '2', pos: [0, 0], target: null, state: 'libre', client: null, pausedUntil: 0 }, // el "2" de city_map.json
  ];
  const clients: Client[] = [];
  const queue: Client[] = [];
  let weatherKO = false;
  let nextClient = 0;
  let timer = 0;
  let visible = true;

  // ---------------------------------------------------------- Kafka (log)
  const hex = (n: number) => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
  function publish(topic: string, payload: object, encrypted = false) {
    const row = document.createElement('div');
    row.className = 'msg';
    const shown = encrypted && !decrypt.checked
      ? { token: `tk_${(payload as { taxi?: string }).taxi ?? ''}…${hex(4)}`, payload: `AES-GCM:${hex(24)}…` }
      : payload;
    row.innerHTML = `<span class="tp" style="--c:${TOPIC_COLOR[topic]}">${topic}</span><code></code>`;
    row.querySelector('code')!.textContent = JSON.stringify(shown);
    log.prepend(row);
    while (log.children.length > 60) log.lastElementChild!.remove();
  }

  // ---------------------------------------------------------- lógica
  const same = (a: Pos, b: Pos) => a[0] === b[0] && a[1] === b[1];
  /** Un paso de move_towards(): ±1 en X y ±1 en Y a la vez, sin salirse del mapa. */
  function step(p: Pos, target: Pos): Pos {
    let [x, y] = p;
    if (x < target[0]) x++; else if (x > target[0]) x--;
    if (y < target[1]) y++; else if (y > target[1]) y--;
    if (x >= SIZE) x = 0; else if (x < 0) x = SIZE - 1;
    if (y >= SIZE) y = 0; else if (y < 0) y = SIZE - 1;
    return [x, y];
  }

  function newClient(dest?: string) {
    const id = 'abcdefghijklmnopqrstuvwxyz'[nextClient++ % 26];
    let pos: Pos;
    do pos = [Math.floor(Math.random() * SIZE), Math.floor(Math.random() * SIZE)];
    while (Object.values(LOCATIONS).some((l) => same(l, pos)) || taxis.some((tx) => same(tx.pos, pos)));
    const destId = dest ?? Object.keys(LOCATIONS)[Math.floor(Math.random() * 3)];
    const c: Client = { id, pos, dest: destId, picked: false, done: false };
    clients.push(c);
    queue.push(c);
    publish('service_requests', { client_id: id, POS: pos.join(','), destino: destId });
    draw();
  }

  function assign() {
    if (weatherKO) return;
    for (const c of [...queue]) {
      const free = taxis.filter((tx) => tx.state === 'libre');
      if (!free.length) return;
      // el taxi libre más cercano (en pasos de move_towards = distancia de Chebyshev)
      const d = (tx: Taxi) => Math.max(Math.abs(tx.pos[0] - c.pos[0]), Math.abs(tx.pos[1] - c.pos[1]));
      const tx = free.sort((a, b) => d(a) - d(b))[0];
      tx.state = 'a_cliente';
      tx.client = c;
      tx.target = c.pos;
      queue.splice(queue.indexOf(c), 1);
      publish('taxi_assignments', { taxi_id: tx.id, client_id: c.id, recogida: c.pos.join(','), destino: c.dest });
    }
  }

  function tick() {
    const now = performance.now();
    assign();
    for (const tx of taxis) {
      if (!tx.target || now < tx.pausedUntil) continue;
      tx.pos = step(tx.pos, tx.target);
      if (tx.client && tx.state === 'con_cliente') tx.client.pos = tx.pos;
      publish('taxi_updates', { taxi: tx.id, POS: tx.pos.join(','), Estado: 'verde', ...(tx.client ? { ClientId: tx.client.id } : {}) }, true);
      if (!same(tx.pos, tx.target)) continue;
      if (tx.state === 'a_cliente' && tx.client) {
        tx.client.picked = true;
        tx.state = 'con_cliente';
        tx.target = LOCATIONS[tx.client.dest];
      } else if (tx.state === 'con_cliente' && tx.client) {
        tx.client.done = true;
        publish('service_responses', { client_id: tx.client.id, status: 'OK', destino: tx.client.dest, taxi_id: tx.id });
        const left = tx.client;
        setTimeout(() => { clients.splice(clients.indexOf(left), 1); draw(); }, 1500);
        tx.client = null;
        tx.state = 'libre';
        tx.target = null;
      } else if (tx.state === 'base') {
        tx.target = null;
      }
    }
    draw();
  }

  // ---------------------------------------------------------- incidencias
  root.querySelector('[data-client]')!.addEventListener('click', () => newClient());
  root.querySelector('[data-sensor]')!.addEventListener('click', () => {
    const moving = taxis.filter((tx) => tx.target);
    const tx = moving[0] ?? taxis[0];
    tx.pausedUntil = performance.now() + 3000; // EC_S: KO y vehículo detenido 3 s
    publish('sensor_updates', { taxi_id: tx.id, status: 'KO' });
    publish('taxi_updates', { taxi: tx.id, POS: tx.pos.join(','), Estado: 'rojo' }, true);
    draw();
  });
  ctcBtn.addEventListener('click', () => {
    weatherKO = !weatherKO;
    ctcBtn.setAttribute('aria-pressed', String(weatherKO));
    ctcBtn.textContent = weatherKO ? t.ctcOk : t.ctcKo;
    if (weatherKO) {
      publish('traffic_updates', { status: 'KO', action: 'return_to_base', position: '0,0' });
      for (const tx of taxis) {
        if (tx.client) {
          // el cliente vuelve a la cola: si iba dentro, se baja donde esté
          tx.client.picked = false;
          queue.unshift(tx.client);
        }
        tx.client = null;
        tx.state = 'base';
        tx.target = BASE;
      }
    } else {
      publish('traffic_updates', { status: 'OK' });
      for (const tx of taxis) if (tx.state === 'base') { tx.state = 'libre'; tx.target = null; }
    }
    draw();
  });

  // ---------------------------------------------------------- dibujo
  let cell = 20;
  function size() {
    const w = Math.min(canvas.parentElement!.clientWidth, 520);
    cell = Math.floor(w / SIZE);
    const dpr = devicePixelRatio || 1;
    canvas.style.width = canvas.style.height = cell * SIZE + 'px';
    canvas.width = canvas.height = cell * SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function label(text: string, [r, c]: Pos, bg: string, fg = '#fff') {
    const p = Math.max(1, Math.floor(cell * 0.08));
    ctx.fillStyle = bg;
    ctx.fillRect(c * cell + p, r * cell + p, cell - 2 * p, cell - 2 * p);
    ctx.fillStyle = fg;
    ctx.font = `700 ${Math.floor(cell * 0.55)}px 'Space Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, c * cell + cell / 2, r * cell + cell / 2 + 1);
  }
  function draw() {
    const now = performance.now();
    ctx.fillStyle = '#f3f1ea';
    ctx.fillRect(0, 0, cell * SIZE, cell * SIZE);
    ctx.strokeStyle = '#dcd7cb';
    ctx.lineWidth = 1;
    for (let i = 0; i <= SIZE; i++) {
      ctx.beginPath(); ctx.moveTo(i * cell + 0.5, 0); ctx.lineTo(i * cell + 0.5, SIZE * cell); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cell + 0.5); ctx.lineTo(SIZE * cell, i * cell + 0.5); ctx.stroke();
    }
    for (const [id, p] of Object.entries(LOCATIONS)) label(id, p, '#2563eb');
    for (const c of clients) if (!c.picked && !c.done) label(c.id, c.pos, '#facc15', '#161616');
    for (const c of clients) if (c.done) label(c.id, c.pos, '#86efac', '#14532d');
    for (const tx of taxis) {
      const stopped = now < tx.pausedUntil || (!tx.target && tx.state === 'base');
      const txt = tx.id + (tx.client && tx.state === 'con_cliente' ? tx.client.id : '');
      label(txt, tx.pos, stopped ? '#dc2626' : tx.target ? '#16a34a' : '#64748b');
    }
  }

  let ticks = 0;
  function loop() {
    clearTimeout(timer);
    if (visible) {
      tick();
      // Para que la ciudad no se quede quieta: cada ~6 s llega un cliente nuevo (como mucho 3 esperando).
      if (++ticks % 14 === 0 && !weatherKO && clients.filter((c) => !c.picked && !c.done).length < 3) newClient();
    }
    timer = window.setTimeout(loop, reduce ? 900 : 450);
  }
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  new ResizeObserver(() => { size(); draw(); }).observe(canvas.parentElement!);

  size();
  draw();
  // Arranca con las dos peticiones de EC_Request.json (destinos A y C).
  newClient('A');
  setTimeout(() => newClient('C'), 2500);
  loop();
}
