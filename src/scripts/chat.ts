/**
 * Chat "pregúntale a Mihai".
 *
 * Híbrido:
 *  - Los botones (preguntas rápidas) y las preguntas escritas que encajan claramente con un tema
 *    conocido se responden en local: al instante y sin coste.
 *  - El resto va a un LLM (Gemini) a través de un Cloudflare Worker (PUBLIC_CHAT_ENDPOINT),
 *    que guarda la clave y limita el uso. Si no hay endpoint o falla, se usa la mejor respuesta local.
 *
 * Todo el texto se pinta con textContent (nunca innerHTML con texto del LLM o del usuario).
 */

type Tech = { name: string; icon?: string; mono?: boolean; letter?: string };
type ProjectData = {
  slug: string; title: string; cat: string; emoji: string; bg: string; kind: 'real' | 'sim' | 'live' | 'data';
  summary: string; tags: string[]; repo: string | null; live: string | null; url: string; keywords: string[];
};
type CardKind = 'profile' | 'projects' | 'timeline' | 'stack' | 'demos' | 'contact';
type ChatData = {
  lang: 'es' | 'en'; name: string; emailParts: [string, string] | null; linkedin: string | null; github: string;
  avatar: string | null; avatarTyping: string | null; initials: string; endpoint: string;
  t: Record<'demoReal' | 'demoSim' | 'demoLive' | 'demoData' | 'tryDemo' | 'privateCode' | 'open' | 'tellMe' | 'location' | 'bio' | 'contactSub' | 'llmTag', string>;
  projects: ProjectData[];
  xp: { when: string; role: string; company: string; lead: string }[];
  stack: { label: string; items: Tech[] }[];
  intents: { k: string[]; md: string; card: CardKind | null }[];
  deflect: { withTopic: string[]; generic: string[]; mailSubject: string; mailBody: string; mailButton: string; linkedinButton: string };
  genericTopics: string[];
};
type Reply = { md: string; card?: string; tag?: string };
type Turn = { role: 'user' | 'model'; text: string };

const D: ChatData = JSON.parse(document.getElementById('chat-data')!.textContent!);
const email = D.emailParts ? D.emailParts.join('@') : null;

// ---------------------------------------------------------------- utilidades
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,;:()"]/g, ' ').replace(/\s+/g, ' ').trim();
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Las palabras clave cortas tienen que ser palabra completa ("leo" no debe casar con "petroleo"). */
const has = (n: string, kw: string) =>
  kw.length <= 4 ? new RegExp(`(^|[^a-z0-9])${reEsc(kw)}([^a-z0-9]|$)`).test(n) : n.includes(kw);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- tarjetas
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const avatarHTML = (size: 'mini' | 'pic', typing = false) => {
  const src = typing && D.avatarTyping && !reduceMotion ? D.avatarTyping : D.avatar;
  return src ? `<img class="px" src="${esc(src)}" alt="" ${size === 'mini' ? 'width="38" height="38"' : ''}>` : esc(D.initials);
};
const tags = (ts: string[]) => `<div class="tags">${ts.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
const kindText = (p: ProjectData) => (p.kind === 'real' ? D.t.demoReal : p.kind === 'live' ? D.t.demoLive : p.kind === 'data' ? D.t.demoData : D.t.demoSim);
const badge = (p: ProjectData) => `<span class="dk ${p.kind}">${kindText(p)}</span>`;
const techHTML = (t: Tech) =>
  `<span class="ti">${t.icon ? `<span class="ic"><img src="/icons/${esc(t.icon)}.svg" alt="" width="19" height="19" loading="lazy"${t.mono ? ' class="mono-ic"' : ''}></span>` : `<span class="ic letter" aria-hidden="true">${esc(t.letter ?? '')}</span>`}${esc(t.name)}</span>`;

const CARDS: Record<CardKind, () => string> = {
  profile: () =>
    `<div class="rc profile fade-in"><div class="pic${D.avatar ? ' has-img' : ''}">${avatarHTML('pic')}</div><div class="info"><h4>${esc(D.name)}</h4><div class="meta">${esc(D.t.location)}</div><p>${esc(D.t.bio)}</p>${tags(['Python', 'LLMs', 'FastAPI', 'Docker', 'UA'])}</div></div>`,
  projects: () =>
    `<div class="carousel fade-in">${D.projects
      .map((p) => `<button class="pcard" style="background:${esc(p.bg)}" data-ask="${esc(D.t.tellMe + p.title)}"><div><small>${esc(p.cat)}</small><b>${esc(p.title)}</b></div><span class="emo" aria-hidden="true">${p.emoji}</span><span class="badge-s">${p.kind === 'sim' ? 'DEMO' : kindText(p)}</span></button>`)
      .join('')}</div>`,
  timeline: () =>
    `<div class="tl fade-in">${D.xp.map((x) => `<div class="rc"><div class="d">${esc(x.when)}</div><h5>${esc(x.role)} · ${esc(x.company)}</h5><p>${esc(x.lead)}</p></div>`).join('')}</div>`,
  stack: () =>
    `<div class="rc stackgrid fade-in">${D.stack.map((g) => `<div class="row"><div class="lbl">${esc(g.label)}</div><div class="tech">${g.items.map(techHTML).join('')}</div></div>`).join('')}</div>`,
  contact: () =>
    `<div class="rc contact fade-in"><b style="font-size:18px">${esc(D.name)}</b><span style="color:var(--muted)">${esc(D.t.contactSub)}</span><div class="btns">${email ? `<a class="pill yellow" href="mailto:${esc(email)}">✉ ${esc(email)}</a>` : ''}${D.linkedin ? `<a class="pill ${email ? '' : 'yellow'}" href="${esc(D.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>` : ''}<a class="pill" href="${esc(D.github)}" target="_blank" rel="noopener">GitHub ↗</a></div></div>`,
  demos: () =>
    `<div class="demolist fade-in">${D.projects.map((p) => `<div class="rc">${badge(p).replace('class="dk', 'style="align-self:flex-start" class="dk')}<b>${p.emoji} ${esc(p.title)}</b><span>${esc(p.cat)}</span><a class="linkbtn" href="${esc(p.url)}">${esc(D.t.open)}</a></div>`).join('')}</div>`,
};
/** Tarjeta para escribir a Mihai sobre una pregunta concreta: el email se abre con asunto y pregunta rellenos. */
const deflectCard = (q: string) => {
  const body = D.deflect.mailBody.replace('{q}', q.slice(0, 300));
  // Con correo: se abre con asunto y pregunta rellenos. Sin correo: LinkedIn (y GitHub).
  if (email) {
    const href = `mailto:${email}?subject=${encodeURIComponent(D.deflect.mailSubject)}&body=${encodeURIComponent(body)}`;
    return `<div class="rc contact fade-in"><div class="btns"><a class="pill yellow" href="${esc(href)}">${esc(D.deflect.mailButton)}</a>${D.linkedin ? `<a class="pill" href="${esc(D.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>` : ''}</div><span style="color:var(--muted);font-size:14px">${esc(email)}</span></div>`;
  }
  return `<div class="rc contact fade-in"><div class="btns">${D.linkedin ? `<a class="pill yellow" href="${esc(D.linkedin)}" target="_blank" rel="noopener">${esc(D.deflect.linkedinButton)}</a>` : ''}<a class="pill" href="${esc(D.github)}" target="_blank" rel="noopener">GitHub ↗</a></div></div>`;
};

let deflections = 0;
/** Mensaje fijo y profesional para lo que no se responde (fuera del CV, personal, ajeno, o la IA no está disponible). */
function deflectReply(q: string, topic: string | null, tag?: string): Reply {
  // Los intentos de manipular al asistente (instrucciones, prompt…) reciben el mensaje genérico, sin tema.
  const meta = /instrucc|prompt|sistema|system|instruction|reglas|rules|jailbreak/i;
  const useTopic = topic && !D.genericTopics.includes(topic.toLowerCase()) && !meta.test(topic);
  const pool = useTopic ? D.deflect.withTopic : D.deflect.generic;
  const text = pool[deflections++ % pool.length].replace('{topic}', topic ?? '');
  return { md: text, card: deflectCard(q), tag };
}

const projectCard = (p: ProjectData) =>
  `<div class="rc fade-in" style="padding:18px 20px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><b style="font-size:22px">${p.emoji} ${esc(p.title)}</b>${badge(p)}</div>${tags(p.tags)}<div class="btns"><a class="pill yellow" href="${esc(p.url)}">${esc(D.t.tryDemo)}</a>${p.live ? `<a class="pill" href="${esc(p.live)}" target="_blank" rel="noopener">${esc(new URL(p.live).hostname)} ↗</a>` : ''}${p.repo ? `<a class="pill" href="${esc(p.repo)}" target="_blank" rel="noopener">GitHub ↗</a>` : `<span class="ghost">${esc(D.t.privateCode)}</span>`}</div></div>`;

// ---------------------------------------------------------------- motor local
type Match = { reply: Reply; score: number; coverage: number };

function localMatch(q: string): Match | null {
  const n = norm(q);
  const letters = n.replace(/[^a-z0-9*]/g, '').length || 1;
  let best: Match | null = null;
  const consider = (score: number, reply: () => Reply) => {
    if (score > 0 && (!best || score > best.score)) best = { reply: reply(), score, coverage: Math.min(1, score / letters) };
  };
  for (const p of D.projects) {
    const kws = [...new Set([norm(p.title), ...p.keywords])]; // sin duplicados: el título suele estar también en las palabras clave
    const s = kws.filter((k) => has(n, k)).reduce((a, k) => a + k.replace(/\s/g, '').length, 0);
    consider(s, () => ({ md: `**${p.title}** · ${p.cat}\n\n${p.summary}`, card: projectCard(p) }));
  }
  for (const it of D.intents) {
    const s = it.k.filter((k) => has(n, k)).reduce((a, k) => a + k.replace(/\s/g, '').length, 0);
    consider(s, () => ({ md: it.md, card: it.card ? CARDS[it.card]() : undefined }));
  }
  return best;
}

// ---------------------------------------------------------------- LLM remoto
const turns: Turn[] = [];

type LLMResult = { answer: string } | { deflect: true; topic: string | null };

async function askLLM(q: string): Promise<LLMResult> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(D.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q, lang: D.lang, history: turns.slice(-6) }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = (await res.json()) as { answer?: string; deflect?: boolean; topic?: string | null };
    if (data.deflect) return { deflect: true, topic: typeof data.topic === 'string' ? data.topic.slice(0, 70) : null };
    if (!data.answer) throw new Error('empty');
    return { answer: data.answer.slice(0, 4000) };
  } finally {
    clearTimeout(timer);
  }
}

async function answer(q: string, fromButton: boolean): Promise<Reply> {
  const m = localMatch(q);
  // Botones y preguntas claramente de un tema conocido → local.
  // Solo se responde en local si la pregunta es casi entera un tema conocido (p. ej. «¿Qué proyectos has hecho?»).
  // Las preguntas escritas más elaboradas van al LLM, que ya responde en ~1 s.
  if (m && (fromButton || !D.endpoint || m.coverage >= 0.6)) return m.reply;
  if (D.endpoint) {
    try {
      const r = await askLLM(q);
      if ('deflect' in r) return deflectReply(q, r.topic);
      // Si la pregunta tocaba un tema o proyecto conocido, se añade su tarjeta debajo.
      const card = m && m.coverage >= 0.2 ? m.reply.card : undefined;
      return { md: r.answer, card, tag: D.t.llmTag };
    } catch {
      if (m) return m.reply;
      return deflectReply(q, null);
    }
  }
  return deflectReply(q, null);
}

// ---------------------------------------------------------------- render
const chat = document.getElementById('chat')!;
const inner = document.getElementById('msgsInner')!;
const box = document.getElementById('msgs')!;
const chatInput = document.getElementById('chatInput') as HTMLInputElement;
let busy = false;
let lastFocus: Element | null = null;

function openChat() {
  if (chat.classList.contains('open')) return;
  lastFocus = document.activeElement;
  chat.classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => chatInput.focus(), 250);
}
function closeChat() {
  chat.classList.remove('open');
  document.body.style.overflow = '';
  (lastFocus as HTMLElement | null)?.focus?.();
}

/** Trozos de una línea: **negrita** y texto normal. */
function tokens(line: string) {
  const out: { b: boolean; t: string }[] = [];
  // "\*" es un asterisco literal (p. ej. "A\*"): se aparta antes de buscar las negritas.
  const STAR = '\u0000';
  line.replace(/\\\*/g, STAR).split(/(\*\*[^*]+\*\*)/).forEach((s) => {
    if (!s) return;
    const b = s.startsWith('**') && s.endsWith('**') && s.length > 4;
    out.push({ b, t: (b ? s.slice(2, -2) : s).replaceAll(STAR, '*') });
  });
  return out;
}

async function typeInto(el: HTMLElement, text: string, fast: boolean) {
  for (const tok of tokens(text)) {
    const node = document.createElement(tok.b ? 'strong' : 'span');
    el.appendChild(node);
    if (fast) { node.textContent = tok.t; continue; }
    for (let i = 0; i < tok.t.length; i += 3) {
      node.textContent = tok.t.slice(0, i + 3);
      box.scrollTop = box.scrollHeight;
      await sleep(12);
    }
  }
}

async function streamMd(el: HTMLElement, md: string) {
  const fast = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let list: HTMLElement | null = null;
  for (const raw of md.replace(/\r/g, '').split('\n')) {
    const line = raw.replace(/^#{1,6}\s+/, '').trimEnd();
    const bullet = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      if (!list) { list = document.createElement('ul'); el.appendChild(list); }
      const li = document.createElement('li');
      list.appendChild(li);
      await typeInto(li, bullet[1], fast);
      continue;
    }
    list = null;
    if (!line.trim()) continue;
    const p = document.createElement('p');
    if (el.childNodes.length) p.style.marginTop = '10px';
    el.appendChild(p);
    await typeInto(p, line, fast);
  }
}

async function ask(raw: string, fromButton = false) {
  const q = raw.trim().slice(0, 400);
  if (!q || busy) return;
  busy = true;
  openChat();

  const u = document.createElement('div');
  u.className = 'm-user fade-in';
  u.textContent = q;
  inner.appendChild(u);

  const b = document.createElement('div');
  b.className = 'm-bot fade-in';
  // Mientras se prepara la respuesta, el avatar aparece escribiendo en el portátil.
  b.innerHTML = `<div class="mini-av${D.avatar ? ' has-img' : ''}">${avatarHTML('mini', true)}</div><div class="body"><div class="typing" aria-label="…"><i></i><i></i><i></i></div></div>`;
  inner.appendChild(b);
  box.scrollTop = box.scrollHeight;
  const body = b.querySelector<HTMLElement>('.body')!;

  const [res] = await Promise.all([answer(q, fromButton), sleep(500 + Math.random() * 300)]);
  body.innerHTML = '<div class="txt"></div>';
  await streamMd(body.querySelector<HTMLElement>('.txt')!, res.md);
  if (res.card) body.insertAdjacentHTML('beforeend', res.card);
  if (res.tag) {
    const s = document.createElement('span');
    s.className = 'src';
    s.textContent = res.tag;
    body.appendChild(s);
  }
  b.querySelector('.mini-av')!.innerHTML = avatarHTML('mini');
  box.scrollTop = box.scrollHeight;

  turns.push({ role: 'user', text: q }, { role: 'model', text: res.md });
  busy = false;
}

// ---------------------------------------------------------------- eventos
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLElement>('[data-ask]');
  if (a) {
    e.preventDefault();
    ask(a.dataset.ask!, true);
  }
});
for (const [formId, inputId] of [['heroAsk', 'heroInput'], ['chatAsk', 'chatInput']] as const) {
  document.getElementById(formId)!.addEventListener('submit', (e) => {
    e.preventDefault();
    const i = document.getElementById(inputId) as HTMLInputElement;
    ask(i.value);
    i.value = '';
  });
}
document.getElementById('closeChat')!.addEventListener('click', closeChat);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && chat.classList.contains('open')) closeChat();
});
const toggle = document.getElementById('toggleChips')!;
toggle.addEventListener('click', () => {
  const c = document.getElementById('chatChips')!;
  c.classList.toggle('hidden');
  toggle.textContent = c.classList.contains('hidden') ? toggle.dataset.show! : toggle.dataset.hide!;
});
