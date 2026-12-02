/**
 * ICP punto a punto en 2D (rotación de guiñada + traslación en el plano), el mismo tipo de movimiento al que
 * el proyecto restringe la transformación del TurtleBot. Los datos son sintéticos (el contorno de una
 * habitación); el algoritmo es ICP de verdad: vecino más cercano + alineación óptima por mínimos cuadrados.
 */
export type P = [number, number];

/** Contorno de una habitación con una puerta y un mueble, muestreado como lo vería un sensor de profundidad. */
export function roomScan(step = 0.18, noise = 0.025, seed = 7): P[] {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  const segs: [P, P][] = [
    [[0, 0], [4.2, 0]], [[5.4, 0], [9, 0]], // pared inferior con puerta
    [[9, 0], [9, 6]], [[9, 6], [0, 6]], [[0, 6], [0, 0]],
    [[6, 3.4], [7.8, 3.4]], [[7.8, 3.4], [7.8, 4.8]], [[7.8, 4.8], [6, 4.8]], [[6, 4.8], [6, 3.4]], // mueble
    [[1.2, 4.6], [2.6, 5.4]], // estantería en diagonal
  ];
  const pts: P[] = [];
  for (const [a, b] of segs) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(2, Math.round(len / step));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      pts.push([a[0] + (b[0] - a[0]) * t + rnd() * noise, a[1] + (b[1] - a[1]) * t + rnd() * noise]);
    }
  }
  return pts;
}

export const transform = (pts: P[], th: number, tx: number, ty: number, cx = 4.5, cy = 3): P[] => {
  const c = Math.cos(th), s = Math.sin(th);
  return pts.map(([x, y]) => [c * (x - cx) - s * (y - cy) + cx + tx, s * (x - cx) + c * (y - cy) + cy + ty]);
};

/** Una iteración de ICP: empareja cada punto con su vecino más cercano y calcula la mejor rotación + traslación. */
export function icpStep(src: P[], dst: P[]): { next: P[]; rms: number } {
  const pairs: [P, P][] = [];
  let sq = 0;
  for (const p of src) {
    let best = dst[0], bd = Infinity;
    for (const q of dst) {
      const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
      if (d < bd) { bd = d; best = q; }
    }
    pairs.push([p, best]);
    sq += bd;
  }
  const n = pairs.length;
  const mp = pairs.reduce((a, [p]) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]);
  const mq = pairs.reduce((a, [, q]) => [a[0] + q[0] / n, a[1] + q[1] / n], [0, 0]);
  let sxx = 0, sxy = 0, syx = 0, syy = 0;
  for (const [p, q] of pairs) {
    const px = p[0] - mp[0], py = p[1] - mp[1], qx = q[0] - mq[0], qy = q[1] - mq[1];
    sxx += px * qx; sxy += px * qy; syx += py * qx; syy += py * qy;
  }
  const th = Math.atan2(sxy - syx, sxx + syy);
  const c = Math.cos(th), s = Math.sin(th);
  const next = src.map(([x, y]): P => {
    const dx = x - mp[0], dy = y - mp[1];
    return [c * dx - s * dy + mq[0], s * dx + c * dy + mq[1]];
  });
  return { next, rms: Math.sqrt(sq / n) };
}
