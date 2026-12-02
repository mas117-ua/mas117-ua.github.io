/** Demo de Leo: reproduce el guion turno a turno, con la traza de agentes y la escala GDS-15. */
import { SCRIPT, AGENTS, ITEMS, type ItemState } from './script';

type Lang = 'es' | 'en';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function initLeo(root: HTMLElement) {
  const lang = (root.dataset.lang as Lang) || 'es';
  const t = JSON.parse(root.dataset.t!) as Record<string, string>;
  const chat = root.querySelector<HTMLElement>('[data-chat]')!;
  const trace = root.querySelector<HTMLElement>('[data-trace]')!;
  const grid = root.querySelector<HTMLElement>('[data-grid]')!;
  const score = root.querySelector<HTMLElement>('[data-score]')!;
  const nextBtn = root.querySelector<HTMLButtonElement>('[data-next]')!;
  const playBtn = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-reset]')!;
  const voiceBtn = root.querySelector<HTMLButtonElement>('[data-voice]')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canSpeak = 'speechSynthesis' in window;

  let step = 0;
  let busy = false;
  let playing = false;
  let voice = false;
  let run = 0; // invalida animaciones en curso al reiniciar
  const states = new Map<number, ItemState>();

  // ---------------------------------------------------------- escala
  function drawGrid() {
    grid.innerHTML = '';
    ITEMS.forEach((it, i) => {
      const n = i + 1;
      const s = states.get(n);
      const cell = document.createElement('div');
      cell.className = 'cell ' + (s ?? 'pending');
      cell.title = `${n}. ${it[lang]}`;
      cell.innerHTML = `<b>${n}</b><span>${it[lang]}</span>`;
      grid.appendChild(cell);
    });
    const sym = [...states.values()].filter((s) => s === 'sym').length;
    const scored = [...states.values()].filter((s) => s === 'sym' || s === 'nosym').length;
    score.textContent = t.score.replace('{sym}', String(sym)).replace('{scored}', String(scored));
  }

  // ---------------------------------------------------------- chat
  function bubble(who: 'leo' | 'user' | 'sys', text: string, gloss?: string) {
    const el = document.createElement('div');
    el.className = `b ${who} fade-in`;
    const p = document.createElement('p');
    p.textContent = text;
    el.appendChild(p);
    if (gloss && lang === 'en') {
      const g = document.createElement('small');
      g.textContent = gloss;
      el.appendChild(g);
    }
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
    return el;
  }

  function typing() {
    const el = document.createElement('div');
    el.className = 'b leo typing-b';
    el.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
    return el;
  }

  function traceLine(agent: keyof typeof AGENTS, text: string) {
    const a = AGENTS[agent];
    const el = document.createElement('div');
    el.className = `tl ${agent} fade-in`;
    el.innerHTML = `<span class="ag"><b></b><small></small></span><p></p>`;
    el.querySelector('b')!.textContent = a.name[lang];
    el.querySelector('small')!.textContent = a.model.replace(',', lang === 'en' ? '.' : ',');
    el.querySelector('p')!.textContent = text;
    trace.appendChild(el);
    trace.scrollTop = trace.scrollHeight;
  }

  function speak(text: string) {
    if (!voice || !canSpeak) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'es-ES';
      u.rate = 0.95;
      const es = speechSynthesis.getVoices().find((v) => v.lang.startsWith('es'));
      if (es) u.voice = es;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      speechSynthesis.speak(u);
    });
  }

  // ---------------------------------------------------------- pasos
  async function doStep() {
    if (busy || step >= SCRIPT.length) return;
    busy = true;
    const my = run;
    const s = SCRIPT[step];
    const wait = (ms: number) => sleep(reduce ? 0 : ms);
    updateButtons();

    if (step === 0) trace.innerHTML = '';
    const sep = document.createElement('div');
    sep.className = 'turn';
    sep.textContent = s.system ? t.batch : `${t.turn} ${step + 1}`;
    trace.appendChild(sep);

    if (s.system) {
      bubble('sys', s.system[lang]);
      for (const tr of s.trace) {
        await wait(700);
        if (my !== run) return;
        traceLine(tr.agent, tr.text[lang]);
        applyItems(tr.text.es, s.items);
      }
      if (s.items) for (const [k, v] of Object.entries(s.items)) states.set(Number(k), v);
      drawGrid();
    } else {
      // primero se "piensa" (traza), luego habla Leo, luego responde la paciente
      const tp = typing();
      for (const tr of s.trace) {
        await wait(450);
        if (my !== run) return;
        traceLine(tr.agent, tr.text[lang]);
      }
      if (s.items) {
        for (const [k, v] of Object.entries(s.items)) if (v === 'asked' || v === 'queued' || v === 'evaded') states.set(Number(k), v);
        drawGrid();
      }
      await wait(350);
      if (my !== run) return;
      tp.remove();
      bubble('leo', s.leo!, s.leoEn);
      await speak(s.leo!);
      await wait(900);
      if (my !== run) return;
      if (s.user) bubble('user', s.user, s.userEn);
    }
    step++;
    busy = false;
    updateButtons();
    if (step >= SCRIPT.length) {
      const end = document.createElement('div');
      end.className = 'turn end';
      end.textContent = t.done;
      trace.appendChild(end);
      trace.scrollTop = trace.scrollHeight;
      playing = false;
      updateButtons();
    }
  }

  // En el paso del análisis se van coloreando los ítems a medida que el analizador los puntúa.
  function applyItems(textEs: string, items?: Record<number, ItemState>) {
    if (!items) return;
    const m = textEs.match(/^Ítem (\d+)/);
    if (m && items[Number(m[1])]) {
      states.set(Number(m[1]), items[Number(m[1])]);
      drawGrid();
    }
  }

  async function play() {
    playing = !playing;
    updateButtons();
    while (playing && step < SCRIPT.length) {
      await doStep();
      if (!playing) break;
      await sleep(reduce ? 0 : 1200);
    }
    playing = false;
    updateButtons();
  }

  function reset() {
    run++;
    playing = false;
    busy = false;
    step = 0;
    states.clear();
    chat.innerHTML = '';
    trace.innerHTML = `<p class="hint">${t.hint}</p>`;
    if (canSpeak) speechSynthesis.cancel();
    drawGrid();
    updateButtons();
  }

  function updateButtons() {
    const finished = step >= SCRIPT.length;
    nextBtn.disabled = busy || finished || playing;
    playBtn.disabled = finished;
    playBtn.textContent = playing ? t.pause : t.play;
  }

  nextBtn.addEventListener('click', () => doStep());
  playBtn.addEventListener('click', () => play());
  resetBtn.addEventListener('click', reset);
  if (!canSpeak) voiceBtn.hidden = true;
  voiceBtn.addEventListener('click', () => {
    voice = !voice;
    voiceBtn.setAttribute('aria-pressed', String(voice));
    voiceBtn.textContent = voice ? t.voiceOn : t.voiceOff;
    if (!voice && canSpeak) speechSynthesis.cancel();
  });

  reset();
}
