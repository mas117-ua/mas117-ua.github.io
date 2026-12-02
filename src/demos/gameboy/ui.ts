/**
 * Demo de Game Boy: ejecuta la ROM real del juego (sergigames_ra24, ensamblador Z80) con el emulador
 * gameboy-emulator (TypeScript, licencia ISC). Lo que hace este fichero:
 *  - Solo arranca cuando el usuario pulsa "Encender" (y entonces se puede activar el sonido).
 *  - Teclado solo mientras la consola tiene el foco, para que las flechas no muevan la página.
 *  - Botones táctiles y de ratón.
 *  - Se pausa cuando la consola sale de la pantalla.
 */
import { Gameboy } from 'gameboy-emulator';

type Btn = 'Up' | 'Down' | 'Left' | 'Right' | 'A' | 'B' | 'Start' | 'Select';
type Emu = {
  run(): void;
  loadGame(rom: ArrayBuffer): void;
  onFrameFinished(cb: (img: ImageData) => void): void;
  input: Record<`isPressing${Btn}`, boolean>;
  keyboardManager: Record<'up' | 'down' | 'left' | 'right' | 'a' | 'b' | 'start' | 'select', string>;
  gpu: { colors: { red: number; green: number; blue: number }[] };
  apu: { enableSound(): void; disableSound(): void };
  runFrame(t: number): void;
  previousTime: number;
};

// Paleta verde clásica de la Game Boy original.
const PALETTE = [
  { red: 224, green: 248, blue: 208 },
  { red: 136, green: 192, blue: 112 },
  { red: 52, green: 104, blue: 86 },
  { red: 8, green: 24, blue: 32 },
];

const KEYS: Record<string, Btn> = {
  ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right',
  KeyZ: 'A', KeyA: 'A', Space: 'A', KeyX: 'B', KeyB: 'B',
  Enter: 'Start', ShiftLeft: 'Select', ShiftRight: 'Select', Backspace: 'Select',
};

/**
 * El sonido del emulador necesita SharedArrayBuffer, que el navegador solo permite con cabeceras de
 * aislamiento (COOP/COEP) que GitHub Pages no envía. Sin ellas, el emulador falla al preparar el audio
 * (en segundo plano, sin afectar al juego): ese error conocido se silencia y el botón de sonido no se muestra.
 */
const SOUND_SUPPORTED = typeof SharedArrayBuffer !== 'undefined' && (window as Window & { crossOriginIsolated?: boolean }).crossOriginIsolated === true;
if (!SOUND_SUPPORTED)
  addEventListener('unhandledrejection', (e) => {
    if (String(e.reason).includes('SharedArrayBuffer')) e.preventDefault();
  });

export function initGameBoy(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const power = root.querySelector<HTMLButtonElement>('[data-power]')!;
  const sound = root.querySelector<HTMLButtonElement>('[data-sound]')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const shell = root.querySelector<HTMLElement>('.gb')!;
  const t = JSON.parse(root.dataset.t!) as Record<string, string>;

  let emu: Emu | null = null;
  let paused = false;
  let soundOn = false;

  // El emulador lee los botones una vez por fotograma: un toque muy rápido (pulsar y soltar en menos de
  // 16 ms) no llegaría a verse. Cada pulsación dura al menos MIN_HOLD ms.
  const MIN_HOLD = 90;
  const downAt: Partial<Record<Btn, number>> = {};
  const releaseTimer: Partial<Record<Btn, number>> = {};
  const set = (b: Btn, on: boolean) => {
    if (emu) emu.input[`isPressing${b}`] = on;
    root.querySelector(`[data-btn="${b}"]`)?.classList.toggle('on', on);
  };
  const press = (b: Btn, on: boolean) => {
    clearTimeout(releaseTimer[b]);
    if (on) {
      downAt[b] = performance.now();
      set(b, true);
      return;
    }
    const held = performance.now() - (downAt[b] ?? 0);
    if (held >= MIN_HOLD) set(b, false);
    else releaseTimer[b] = window.setTimeout(() => set(b, false), MIN_HOLD - held);
  };

  async function start() {
    power.disabled = true;
    status.textContent = t.loading;
    try {
      const rom = await (await fetch(root.dataset.rom!)).arrayBuffer();
      const gb = new Gameboy() as unknown as Emu;
      // Se desactiva el teclado global del emulador: lo gestionamos nosotros con el foco en la consola.
      for (const k of Object.keys(gb.keyboardManager) as (keyof Emu['keyboardManager'])[]) gb.keyboardManager[k] = '__off__';
      gb.gpu.colors = PALETTE.map((c) => ({ ...c }));
      gb.loadGame(rom);
      gb.onFrameFinished((img) => ctx.putImageData(img, 0, 0));
      // Pausa sin tocar la librería: el bucle siempre llama a this.runFrame.
      const runFrame = gb.runFrame.bind(gb);
      gb.runFrame = (time: number) => {
        if (paused) {
          gb.previousTime = 0;
          requestAnimationFrame((x) => gb.runFrame(x));
          return;
        }
        runFrame(time);
      };
      emu = gb;
      gb.run();
      shell.classList.add('running');
      sound.hidden = !SOUND_SUPPORTED;
      status.textContent = t.playing;
      shell.focus({ preventScroll: true });
    } catch {
      status.textContent = t.error;
      power.disabled = false;
    }
  }

  power.addEventListener('click', start);

  sound.addEventListener('click', () => {
    if (!emu || !SOUND_SUPPORTED) return;
    soundOn = !soundOn;
    if (soundOn) emu.apu.enableSound();
    else emu.apu.disableSound();
    sound.setAttribute('aria-pressed', String(soundOn));
    sound.textContent = soundOn ? t.soundOn : t.soundOff;
  });

  // Teclado: solo con la consola enfocada.
  shell.addEventListener('keydown', (e) => {
    const b = KEYS[e.code];
    if (!b || !emu) return;
    e.preventDefault();
    press(b, true);
  });
  shell.addEventListener('keyup', (e) => {
    const b = KEYS[e.code];
    if (!b) return;
    e.preventDefault();
    press(b, false);
  });
  shell.addEventListener('blur', () => (Object.values(KEYS) as Btn[]).forEach((b) => press(b, false)));

  // Botones en pantalla (táctil y ratón). Se capturan para que soltar fuera del botón también lo suelte.
  root.querySelectorAll<HTMLElement>('[data-btn]').forEach((el) => {
    const b = el.dataset.btn as Btn;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      shell.focus({ preventScroll: true });
      press(b, true);
    });
    const up = () => press(b, false);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
  });

  // Pausa cuando no se ve.
  new IntersectionObserver(([entry]) => {
    paused = !entry.isIntersecting;
    if (emu) status.textContent = paused ? t.paused : t.playing;
  }).observe(canvas);
}
