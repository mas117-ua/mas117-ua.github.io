/* Comportamiento común a todas las páginas. */
import { EMAIL_PARTS } from '../data/profile';

const root = document.documentElement;

// ---- Tema (claro por defecto; se recuerda si el visitante elige oscuro)
document.getElementById('theme')?.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  if (dark) root.dataset.theme = 'dark';
  else delete root.dataset.theme;
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch {}
});

// ---- Nav con borde al hacer scroll + botón de volver arriba
const nav = document.getElementById('nav');
const totop = document.getElementById('totop');
const onScroll = () => {
  nav?.classList.toggle('scrolled', scrollY > 10);
  totop?.classList.toggle('show', scrollY > 600);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
totop?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

// ---- Email: se monta aquí para que no esté en el HTML
const email = EMAIL_PARTS ? EMAIL_PARTS.join('@') : null;
if (email) document.querySelectorAll<HTMLAnchorElement>('.js-email').forEach((a) => {
  a.href = 'mailto:' + email;
  a.textContent = email;
});

// ---- Pestañas de experiencia (con teclado: flechas izquierda/derecha y arriba/abajo)
const tabs = [...document.querySelectorAll<HTMLButtonElement>('.xp-item[role="tab"]')];
function selectTab(i: number, focus = false) {
  tabs.forEach((tab, j) => {
    const on = i === j;
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute('aria-controls')!);
    if (panel) {
      panel.hidden = !on;
      if (on) {
        panel.classList.remove('fade-in');
        void panel.offsetWidth;
        panel.classList.add('fade-in');
      }
    }
  });
  if (focus) tabs[i].focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(i));
  tab.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (d) {
      e.preventDefault();
      selectTab((i + d + tabs.length) % tabs.length, true);
    }
  });
});

// ---- Pantallitas animadas de los proyectos destacados (solo se animan cuando se ven)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function runMencionalia(el: HTMLElement) {
  const ring = el.querySelector<HTMLElement>('.ring')!;
  const pct = ring.querySelector('b')!;
  const log = el.querySelector<HTMLElement>('.mlog')!;
  const lines: string[] = JSON.parse(log.dataset.lines || '[]');
  const bars = [...el.querySelectorAll<HTMLElement>('.bars span')];
  const timers: number[] = [];
  let iv = 0;
  const start = () => {
    log.innerHTML = '';
    bars.forEach((b) => (b.style.width = '0'));
    let p = 0;
    lines.forEach((s, i) =>
      timers.push(
        window.setTimeout(() => {
          const line = document.createElement('div');
          line.textContent = s;
          if (s.startsWith('✓')) line.className = 'ok';
          log.appendChild(line);
        }, 400 + i * 700),
      ),
    );
    clearInterval(iv);
    iv = window.setInterval(() => {
      p += 2;
      ring.style.setProperty('--p', String(p));
      pct.textContent = p + '%';
      if (p >= 64) clearInterval(iv);
    }, 30);
    timers.push(window.setTimeout(() => bars.forEach((b) => (b.style.width = b.dataset.w + '%')), 300));
  };
  return { start, stop: () => { timers.splice(0).forEach(clearTimeout); clearInterval(iv); } };
}

function runLeo(el: HTMLElement) {
  const bar = el.querySelector<HTMLElement>('.gds-bar')!;
  if (!bar.children.length) for (let i = 0; i < 15; i++) bar.appendChild(document.createElement('i'));
  const bubs = [...el.querySelectorAll<HTMLElement>('.bub')];
  const timers: number[] = [];
  const start = () => {
    bubs.forEach((b) => b.classList.remove('show'));
    [...bar.children].forEach((g) => g.classList.remove('on'));
    bubs.forEach((b, i) =>
      timers.push(
        window.setTimeout(() => {
          b.classList.add('show');
          if (i % 2) for (let k = 0; k < (i + 1) * 2; k++) bar.children[k]?.classList.add('on');
        }, 500 + i * 1200),
      ),
    );
  };
  return { start, stop: () => timers.splice(0).forEach(clearTimeout) };
}

function runInvoice(el: HTMLElement) {
  const w = el.querySelector<HTMLElement>('.vwave')!;
  if (!w.children.length)
    for (let i = 0; i < 44; i++) {
      const b = document.createElement('i');
      b.style.animationDelay = (Math.random() * 1.1).toFixed(2) + 's';
      b.style.animationDuration = (0.7 + Math.random() * 0.8).toFixed(2) + 's';
      w.appendChild(b);
    }
  return { start: () => {}, stop: () => {} };
}

const RUNNERS: Record<string, (el: HTMLElement) => { start: () => void; stop: () => void }> = {
  mencionalia: runMencionalia,
  leo: runLeo,
  voiceinvoice: runInvoice,
};

document.querySelectorAll<HTMLElement>('[data-mini]').forEach((el) => {
  const make = RUNNERS[el.dataset.mini!];
  if (!make) return;
  const r = make(el);
  if (reduce) {
    // Sin animaciones: se muestra el estado final.
    r.start();
    return;
  }
  let loop = 0;
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      r.start();
      loop = window.setInterval(() => { r.stop(); r.start(); }, 7500);
    } else {
      clearInterval(loop);
      r.stop();
    }
  });
  io.observe(el);
});
