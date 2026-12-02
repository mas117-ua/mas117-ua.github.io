/**
 * Port línea a línea de P1plantilla (mapa.py, estado.py y las funciones astar / astar_epsilon de main.py)
 * del repositorio mas117-ua/A-Pathfinding. Se mantienen las mismas listas (frontera e interior),
 * el mismo orden de sucesores y el mismo desempate, así que el resultado es idéntico al original.
 * Lo único añadido: se devuelve el orden de expansión y el camino para poder dibujarlos.
 */

// ---------------------------------------------------------------- mapa.py
export type Grid = number[][]; // 0 hierba · 1 muro · 4 agua · 5 roca
export type Pos = [number, number]; // [fila, columna]

/** leer(): solo cuenta los caracteres . # ~ * (ignora espacios). */
export function parseMap(txt: string): Grid {
  const code: Record<string, number> = { '.': 0, '#': 1, '~': 4, '*': 5 };
  return txt
    .split('\n')
    .map((line) => [...line].filter((ch) => ch in code).map((ch) => code[ch]))
    .filter((row) => row.length > 0);
}

/** movimientosValidos(): 8 vecinos dentro del mapa (0 < f < alto, 0 < c < ancho) que no sean muro. */
export function validMoves(grid: Grid, [fil, col]: Pos): Pos[] {
  const alto = grid.length;
  const ancho = grid[0].length;
  const out: Pos[] = [];
  const desp: Pos[] = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [df, dc] of desp) {
    const nf = fil + df;
    const nc = col + dc;
    if (0 < nf && nf < alto && 0 < nc && nc < ancho) {
      if ([0, 4, 5].includes(grid[nf][nc])) out.push([nf, nc]);
    }
  }
  return out;
}

/** coste(): 1 en recto, 1,5 en diagonal. */
export const stepCost = ([x1, y1]: Pos, [x2, y2]: Pos) => (x1 === x2 || y1 === y2 ? 1 : 1.5);

/** calorias(): hierba 2, agua 4, roca 6. */
export function calories(grid: Grid, [f, c]: Pos): number {
  const celda = grid[f][c];
  if (celda === 0) return 2;
  if (celda === 4) return 4;
  if (celda === 5) return 6;
  return 0;
}

// ---------------------------------------------------------------- heurísticas (main.py)
export type Heuristic = 'manhattan' | 'euclidea' | 'octil';
export const HEURISTICS: Record<Heuristic, (dest: Pos, pos: Pos) => number> = {
  manhattan: (d, p) => Math.abs(d[0] - p[0]) + Math.abs(d[1] - p[1]),
  euclidea: (d, p) => Math.sqrt((d[0] - p[0]) ** 2 + (d[1] - p[1]) ** 2),
  octil: (d, p) => {
    const dx = Math.abs(d[0] - p[0]);
    const dy = Math.abs(d[1] - p[1]);
    return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy);
  },
};

// ---------------------------------------------------------------- estado.py
type Estado = { pos: Pos; g: number; f: number; padre: Estado | null };
const same = (a: Pos, b: Pos) => a[0] === b[0] && a[1] === b[1];

export type Result = {
  found: boolean;
  cost: number;
  calories: number;
  path: Pos[];
  /** Casillas en el orden en que se expandieron (lo que el original guardaba en mapa_nodos). */
  expanded: Pos[];
};

export type Options = { algorithm: 'astar' | 'astar-epsilon'; heuristic: Heuristic; epsilon?: number };

/** astar() y astar_epsilon() de main.py en una sola función: solo cambia cómo se elige el nodo a expandir. */
export function search(grid: Grid, origen: Pos, destino: Pos, opts: Options): Result {
  const h = HEURISTICS[opts.heuristic];
  const epsilon = opts.epsilon ?? 0.5;
  const li: Estado[] = []; // lista interior
  const lf: Estado[] = [{ pos: origen, g: 0, f: 0, padre: null }]; // lista frontera
  const expanded: Pos[] = [];

  while (lf.length) {
    let n: Estado;
    if (opts.algorithm === 'astar') {
      // n = estado con menor f (el primero en caso de empate)
      n = lf[0];
      for (const est of lf) if (est.f < n.f) n = est;
    } else {
      // Lista focal: f(n) ≤ (1+ε)·f_min; de ella, el de menos calorías (el primero en caso de empate)
      const fMin = Math.min(...lf.map((e) => e.f));
      const focal = lf.filter((e) => e.f <= (1 + epsilon) * fMin);
      n = focal[0];
      let minCal = Infinity;
      for (const est of focal) {
        const cal = calories(grid, est.pos);
        if (cal < minCal) {
          minCal = cal;
          n = est;
        }
      }
    }

    if (same(n.pos, destino)) {
      const path: Pos[] = [];
      let cal = 0;
      for (let s: Estado | null = n; s; s = s.padre) {
        path.push(s.pos);
        if (s.padre) cal += calories(grid, s.pos); // no se suman las calorías de la casilla origen
      }
      path.reverse();
      return { found: true, cost: n.f, calories: cal, path, expanded };
    }

    lf.splice(lf.indexOf(n), 1);
    li.push(n);
    expanded.push(n.pos);

    for (const m of validMoves(grid, n.pos)) {
      const g = n.g + stepCost(n.pos, m);
      const f = g + h(destino, m);
      if (!li.some((e) => same(e.pos, m))) {
        const enFrontera = lf.find((e) => same(e.pos, m));
        if (!enFrontera) {
          lf.push({ pos: m, g, f, padre: n });
        } else if (f < enFrontera.f) {
          enFrontera.padre = n;
          enFrontera.f = f;
          enFrontera.g = g;
        }
      }
    }
  }
  return { found: false, cost: -1, calories: 0, path: [], expanded };
}
