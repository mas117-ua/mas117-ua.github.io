import type { L } from '../i18n/ui';

export type Experience = {
  id: string;
  company: string;
  role: L;
  roleShort: L;
  when: L;
  short: string;
  where: L;
  lead: L;
  /** Viñetas; admiten <b>…</b>. */
  points: { es: string[]; en: string[] };
  tags: string[];
};

export const EXPERIENCE: Experience[] = [
  {
    id: 'orizon',
    company: 'Orizon Sistemas de Información',
    role: { es: 'AI Engineer (prácticas)', en: 'AI Engineer (internship)' },
    roleShort: { es: 'AI Engineer', en: 'AI Engineer' },
    when: { es: 'sept. 2025 – nov. 2025', en: 'Sep 2025 – Nov 2025' },
    short: '2025',
    where: { es: 'Alicante · remoto/híbrido', en: 'Alicante · remote/hybrid' },
    lead: {
      es: 'Un agente de IA que responde preguntas sobre los datos de negocio de la empresa.',
      en: "An AI agent that answers questions about the company's business data.",
    },
    points: {
      es: [
        '<b>Agente con Google Gemini</b> que responde llamando a herramientas sobre los datos de la empresa.',
        '<b>Caché de entidades</b> que redujo las llamadas repetidas y la latencia de las consultas.',
        '<b>Análisis bajo demanda:</b> el agente genera y ejecuta código Pandas para calcular estadísticas y agrupaciones.',
        '<b>Fuzzy matching</b> para encontrar el registro correcto aunque la consulta sea imprecisa.',
        '<b>Contexto de conversación</b> para mantener el estado en sesiones largas.',
        'Tests de integración con <b>pytest</b>, logging estructurado y <b>Docker Compose</b> para que desarrollo y producción usen el mismo entorno.',
      ],
      en: [
        '<b>Google Gemini agent</b> that answers by calling tools over the company data.',
        '<b>Entity cache</b> that cut repeated calls and query latency.',
        '<b>On-demand analysis:</b> the agent writes and runs Pandas code to compute statistics and aggregations.',
        '<b>Fuzzy matching</b> to find the right record even when the query is imprecise.',
        '<b>Conversation context</b> to keep state across long sessions.',
        'Integration tests with <b>pytest</b>, structured logging and <b>Docker Compose</b> so development and production share the same environment.',
      ],
    },
    tags: ['Python', 'Gemini', 'Pandas', 'pytest', 'Docker Compose'],
  },
  {
    id: 'beply',
    company: 'Beply Technologies',
    role: { es: 'Desarrollador de IA y software (prácticas)', en: 'AI & software developer (internship)' },
    roleShort: { es: 'Desarrollador de IA', en: 'AI developer' },
    when: { es: 'feb. 2025 – abr. 2025', en: 'Feb 2025 – Apr 2025' },
    short: '2025',
    where: { es: 'Alicante', en: 'Alicante' },
    lead: {
      es: 'Dos servicios con LLMs para generar contenido y mantener una base de conocimiento.',
      en: 'Two LLM-powered services to generate content and maintain a knowledge base.',
    },
    points: {
      es: [
        '<b>Blog AI Generator:</b> vigila fuentes de contenido y genera posts de blog con LLMs (ChatGPT, Ollama), con MongoDB.',
        'Reglas para decidir <b>cuándo actualizar</b> posts existentes y un ciclo de feedback para mejorar el contenido.',
        '<b>Doc AI Scraper:</b> extrae documentación técnica con BeautifulSoup4, la clasifica con DeepSeek y la sincroniza con Wiki.js mediante su <b>API GraphQL</b>.',
      ],
      en: [
        '<b>Blog AI Generator:</b> monitors content sources and generates blog posts with LLMs (ChatGPT, Ollama), backed by MongoDB.',
        'Rules to decide <b>when to update</b> existing posts and a feedback loop to improve the content.',
        '<b>Doc AI Scraper:</b> extracts technical documentation with BeautifulSoup4, classifies it with DeepSeek and syncs it to Wiki.js through its <b>GraphQL API</b>.',
      ],
    },
    tags: ['Python', 'MongoDB', 'OpenAI', 'Ollama', 'DeepSeek', 'GraphQL'],
  },
  {
    id: 'forty',
    company: 'Forty Gestión',
    role: { es: 'Técnico de soporte IT', en: 'IT support technician' },
    roleShort: { es: 'Soporte IT', en: 'IT support' },
    when: { es: 'jul. 2023 – jun. 2024', en: 'Jul 2023 – Jun 2024' },
    short: '2023–24',
    where: { es: 'Alicante', en: 'Alicante' },
    lead: { es: 'Soporte técnico del día a día de la empresa.', en: "Day-to-day technical support for the company." },
    points: {
      es: [
        'Mantenimiento de los <b>sistemas de punto de venta</b> (Dual Link) usados en la operativa diaria.',
        'Resolución de incidencias de <b>hardware, software y red</b> del personal.',
      ],
      en: [
        'Maintenance of the <b>point-of-sale systems</b> (Dual Link) used in daily operations.',
        "Troubleshooting staff <b>hardware, software and network</b> issues.",
      ],
    },
    tags: ['TPV / POS', 'Networking', 'Support'],
  },
];
