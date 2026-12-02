/** Interfaz de la demo de A*: dibuja el mapa en un canvas, anima la búsqueda y compara configuraciones. */
import { MAPS, type MapId } from './maps';
import { parseMap, search, validMoves, type Grid, type Pos, type Options, type Heuristic, type Result } from './astar';

type T = Record<string, string>;

// Colores del original (main.py)
const COLORS: Record<number, string> = { 0: 'rgb(250,180,160)', 1: 'rgb(30,70,140)', 4: 'rgb(173,216,230)', 5: 'rgb(110,75,48)' };
const PATH = 'rgb(255,214,0)';

/**
 * Inicio y meta por defecto: la primera y la última casilla (en orden de lectura) de la zona conectada
 * más grande del mapa, para que siempre haya camino. Se usan los mismos movimientos que la búsqueda.
 */
function defaultEnds(grid: Grid): [Pos, Pos] {
  const key = ([f, c]: Pos) => f * 1000 + c;
  const seen = new Set<number>();
  let best: Pos[] = [];
  for (let f = 1; f < grid.length; f++)
    for (let c = 1; c < grid[0].length; c++) {
      if (![0, 4, 5].includes(grid[f][c]) || seen.has(key([f, c]))) continue;
      const comp: Pos[] = [];
      const stack: Pos[] = [[f, c]];
      seen.add(key([f, c]));
      while (stack.length) {
        const p = stack.pop()!;
        comp.push(p);
        for (const m of validMoves(grid, p)) if (!seen.has(key(m))) { seen.add(key(m)); stack.push(m); }
      }
      if (comp.length > best.length) best = comp;
    }
  best.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return [best[0], best[best.length - 1]];
}

export function initAstar(root: HTMLElement) {
  const t: T = JSON.parse(root.dataset.t!);
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const stats = root.querySelector<HTMLElement>('[data-stats]')!;
  const table = root.querySelector<HTMLElement>('[data-compare]')!;
  const runBtn = root.querySelector<HTMLButtonElement>('[data-run]')!;
  const cmpBtn = root.querySelector<HTMLButtonElement>('[data-cmp]')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // En pantallas estrechas se empieza por el mapa pequeño: sus casillas se pueden tocar con el dedo.
  let mapId: MapId = canvas.parentElement!.clientWidth < 520 ? 'pequeno' : 'grande';
  let grid = parseMap(MAPS[mapId]);
  let [start, goal] = defaultEnds(grid);
  let placing: 'start' | 'goal' = 'start';
  let opts: Options = { algorithm: 'astar', heuristic: 'manhattan', epsilon: 0.5 };
  let shown: { expanded: Pos[]; path: Pos[] } = { expanded: [], path: [] };
  let anim = 0;
  let cell = 10;

  // ---------------------------------------------------------- dibujo
  function size() {
    const w = canvas.parentElement!.clientWidth;
    cell = Math.max(6, Math.floor(w / grid[0].length));
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = cell * grid[0].length + 'px';
    canvas.style.height = cell * grid.length + 'px';
    canvas.width = cell * grid[0].length * dpr;
    canvas.height = cell * grid.length * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(nExpanded = shown.expanded.length, showPath = true) {
    const gap = cell >= 14 ? 1 : 0;
    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(0, 0, cell * grid[0].length, cell * grid.length);
    for (let f = 0; f < grid.length; f++)
      for (let c = 0; c < grid[0].length; c++) {
        ctx.fillStyle = COLORS[grid[f][c]];
        ctx.fillRect(c * cell + gap, f * cell + gap, cell - gap, cell - gap);
      }
    // nodos expandidos (más oscuros cuanto antes se expandieron)
    const total = Math.max(1, shown.expanded.length);
    for (let i = 0; i < nExpanded; i++) {
      const [f, c] = shown.expanded[i];
      ctx.fillStyle = `rgba(20,20,20,${0.45 - 0.25 * (i / total)})`;
      ctx.fillRect(c * cell + gap, f * cell + gap, cell - gap, cell - gap);
      if (cell >= 26) {
        ctx.fillStyle = '#fff';
        ctx.font = `600 ${Math.floor(cell * 0.32)}px 'Space Mono', monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i), c * cell + cell / 2, f * cell + cell / 2);
      }
    }
    if (showPath)
      for (const [f, c] of shown.path) {
        ctx.fillStyle = PATH;
        const p = Math.max(1, Math.floor(cell * 0.2));
        ctx.fillRect(c * cell + p, f * cell + p, cell - 2 * p, cell - 2 * p);
      }
    const emoji = (pos: Pos, e: string) => {
      ctx.font = `${Math.floor(cell * 0.9)}px system-ui, 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(e, pos[1] * cell + cell / 2, pos[0] * cell + cell / 2 + 1);
    };
    emoji(start, '🐇');
    emoji(goal, '🥕');
  }

  // ---------------------------------------------------------- resultados
  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1)).replace('.', t.dec);
  function showStats(r: Result | null) {
    if (!r) { stats.innerHTML = `<span class="muted">${t.hint}</span>`; return; }
    if (!r.found) { stats.innerHTML = `<b>${t.noPath}</b>`; return; }
    stats.innerHTML = [
      [t.cost, fmt(r.cost)],
      [t.cal, fmt(r.calories)],
      [t.expanded, String(r.expanded.length)],
      [t.steps, String(r.path.length - 1)],
    ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
  }

  function run() {
    cancelAnimationFrame(anim);
    table.innerHTML = '';
    const r = search(grid, start, goal, opts);
    shown = { expanded: r.expanded, path: r.path };
    if (reduce) { draw(); showStats(r); return; }
    showStats(null);
    stats.innerHTML = `<span class="muted">${t.searching}</span>`;
    const per = Math.max(1, Math.ceil(r.expanded.length / 90));
    let i = 0;
    const step = () => {
      i = Math.min(r.expanded.length, i + per);
      draw(i, false);
      if (i < r.expanded.length) anim = requestAnimationFrame(step);
      else { draw(); showStats(r); }
    };
    anim = requestAnimationFrame(step);
  }

  function compare() {
    const combos: [string, Options][] = [
      ['A* · Manhattan', { algorithm: 'astar', heuristic: 'manhattan' }],
      ['A* · ' + t.euclidea, { algorithm: 'astar', heuristic: 'euclidea' }],
      ['A* · ' + t.octil, { algorithm: 'astar', heuristic: 'octil' }],
      ['A*ε (ε = 0' + t.dec + '5)', { algorithm: 'astar-epsilon', heuristic: 'manhattan', epsilon: 0.5 }],
    ];
    const rows = combos.map(([name, o]) => ({ name, r: search(grid, start, goal, o) }));
    const ok = rows.filter((x) => x.r.found);
    if (!ok.length) { table.innerHTML = `<p>${t.noPath}</p>`; return; }
    const best = (k: 'cost' | 'calories' | 'n') =>
      Math.min(...ok.map((x) => (k === 'n' ? x.r.expanded.length : x.r[k])));
    const bc = best('cost'), bk = best('calories'), bn = best('n');
    table.innerHTML = `<table><thead><tr><th>${t.config}</th><th>${t.cost}</th><th>${t.cal}</th><th>${t.expanded}</th></tr></thead><tbody>${rows
      .map(({ name, r }) =>
        r.found
          ? `<tr><td>${name}</td><td class="${r.cost === bc ? 'best' : ''}">${fmt(r.cost)}</td><td class="${r.calories === bk ? 'best' : ''}">${fmt(r.calories)}</td><td class="${r.expanded.length === bn ? 'best' : ''}">${r.expanded.length}</td></tr>`
          : `<tr><td>${name}</td><td colspan="3">${t.noPath}</td></tr>`,
      )
      .join('')}</tbody></table><p class="muted">${t.cmpNote}</p>`;
  }

  // ---------------------------------------------------------- controles
  function setGroup(name: string, value: string) {
    root.querySelectorAll<HTMLButtonElement>(`[data-group="${name}"] button`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === value)));
  }
  root.querySelectorAll<HTMLElement>('[data-group]').forEach((g) =>
    g.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('button[data-v]');
      if (!b) return;
      const v = b.dataset.v!;
      const name = g.dataset.group!;
      setGroup(name, v);
      if (name === 'map') {
        mapId = v as MapId;
        grid = parseMap(MAPS[mapId]);
        [start, goal] = defaultEnds(grid);
        shown = { expanded: [], path: [] };
        table.innerHTML = '';
        showStats(null);
        size();
        draw();
        return;
      }
      if (name === 'alg') opts = { ...opts, algorithm: v as Options['algorithm'] };
      if (name === 'heur') opts = { ...opts, heuristic: v as Heuristic };
      if (name === 'place') { placing = v as 'start' | 'goal'; return; }
      run();
    }),
  );

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const c = Math.floor((e.clientX - rect.left) / cell);
    const f = Math.floor((e.clientY - rect.top) / cell);
    if (!grid[f] || ![0, 4, 5].includes(grid[f][c])) return; // como bueno(): solo hierba, agua o roca
    if (placing === 'start') { start = [f, c]; placing = 'goal'; }
    else { goal = [f, c]; placing = 'start'; }
    setGroup('place', placing);
    shown = { expanded: [], path: [] };
    table.innerHTML = '';
    showStats(null);
    draw();
  });

  runBtn.addEventListener('click', run);
  cmpBtn.addEventListener('click', () => { run(); compare(); });
  new ResizeObserver(() => { size(); draw(); }).observe(canvas.parentElement!);

  setGroup('map', mapId);
  size();
  draw();
  showStats(null);
}
