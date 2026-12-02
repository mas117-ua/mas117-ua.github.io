import type { L } from '../i18n/ui';

export const NAME = 'Mihai';
/**
 * Correo de contacto. NUNCA el personal: un alias que reenvía al Gmail (p. ej. ['hola', 'tudominio.dev'],
 * con Email Routing de Cloudflare). Mientras sea null, la web no muestra ningún correo.
 * Se monta en el navegador para que los bots no lo recojan del HTML.
 */
export const EMAIL_PARTS: readonly [string, string] | null = null;
/** URL del perfil de LinkedIn. Mientras sea null, no se muestra el botón. */
export const LINKEDIN: string | null = 'https://www.linkedin.com/in/mihai-alexandru-stefanoiu-9745bb278/';

export const ABOUT = {
  big: {
    es: 'Me gusta construir <mark>software que la gente use</mark> de verdad, y lo que más me interesa ahora es la IA aplicada.',
    en: 'I like building <mark>software people actually use</mark>, and what interests me most right now is applied AI.',
  } satisfies L,
  paras: {
    es: [
      'He hecho dos prácticas como desarrollador de IA (Orizon y Beply), tengo un producto en producción (Mencionalia) y estoy terminando Ingeniería Informática en la Universidad de Alicante. Mi TFG es un asistente de voz para personas mayores que funciona en local.',
      'Suelo trabajar con Python y modelos de lenguaje, y uso herramientas de IA para ir más rápido sin dejar de revisar lo que hago.',
    ],
    en: [
      "I've done two internships as an AI developer (Orizon and Beply), I have a product in production (Mencionalia) and I'm finishing my Computer Engineering degree at the University of Alicante. My thesis is a voice assistant for older adults that runs locally.",
      'I usually work with Python and language models, and I use AI tools to move faster while still reviewing what I build.',
    ],
  },
  facts: [
    { n: '2', l: { es: 'prácticas en IA', en: 'AI internships' } },
    { n: '10', l: { es: 'proyectos con demo', en: 'projects with demos' } },
    { n: '4', l: { es: 'idiomas', en: 'languages' } },
  ],
};

export const EDUCATION: { title: L; sub: L }[] = [
  {
    title: { es: 'Grado en Ingeniería Informática', en: 'BSc in Computer Engineering' },
    sub: { es: 'Universidad de Alicante · 2021 – actualidad', en: 'University of Alicante · 2021 – present' },
  },
  {
    title: { es: 'TFG: Leo', en: 'Thesis: Leo' },
    sub: {
      es: 'Asistente por voz para personas mayores con un LLM local',
      en: 'Voice assistant for older adults powered by a local LLM',
    },
  },
];

export const LANGUAGES: { name: L; level: L }[] = [
  { name: { es: 'Español', en: 'Spanish' }, level: { es: 'Nativo', en: 'Native' } },
  { name: { es: 'Inglés', en: 'English' }, level: { es: 'B2', en: 'B2' } },
  { name: { es: 'Rumano', en: 'Romanian' }, level: { es: 'Nativo', en: 'Native' } },
  { name: { es: 'Valenciano', en: 'Valencian' }, level: { es: 'C1', en: 'C1' } },
];

export const HOW_I_WORK: { title: L; sub: L }[] = [
  {
    title: { es: 'Desarrollo con IA', en: 'AI-assisted development' },
    sub: {
      es: 'Claude Code y Cursor para prototipar, refactorizar, escribir tests y revisar código',
      en: 'Claude Code and Cursor to prototype, refactor, write tests and review code',
    },
  },
  { title: { es: 'Equipo', en: 'Team' }, sub: { es: 'Jira y Scrum', en: 'Jira and Scrum' } },
];
