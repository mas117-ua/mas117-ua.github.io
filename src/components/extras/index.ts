import LeoPaper from './LeoPaper.astro';

/** Secciones extra de algunos proyectos (por slug), que van después de «El problema / Qué construí». */
export const EXTRAS: Record<string, typeof LeoPaper> = {
  leo: LeoPaper,
};
