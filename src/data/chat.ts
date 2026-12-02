/**
 * Respuestas locales del chat. Lo que encaja con estas intenciones se responde
 * al instante en el navegador; el resto va al LLM (Gemini, vía Cloudflare Worker).
 *
 * `k`: palabras clave sin tildes y en minúsculas (se mezclan ES y EN).
 * `md`: respuesta en un markdown mínimo (**negrita** y listas con "- ").
 * `card`: tarjeta enriquecida que se pinta debajo de la respuesta.
 */
export type CardKind = 'profile' | 'projects' | 'timeline' | 'stack' | 'demos' | 'contact';

export type Intent = {
  k: string[];
  md: { es: string; en: string };
  card?: CardKind;
};

export const CHIPS: { icon: 'me' | 'proj' | 'exp' | 'stack' | 'demo' | 'contact'; label: { es: string; en: string }; q: { es: string; en: string } }[] = [
  { icon: 'me', label: { es: 'Sobre mí', en: 'About me' }, q: { es: 'Cuéntame quién eres', en: 'Tell me who you are' } },
  { icon: 'proj', label: { es: 'Proyectos', en: 'Projects' }, q: { es: '¿Qué proyectos has hecho?', en: 'What projects have you built?' } },
  { icon: 'exp', label: { es: 'Experiencia', en: 'Experience' }, q: { es: '¿Dónde has trabajado?', en: 'Where have you worked?' } },
  { icon: 'stack', label: { es: 'Stack', en: 'Stack' }, q: { es: '¿Qué tecnologías usas?', en: 'What technologies do you use?' } },
  { icon: 'demo', label: { es: 'Demos', en: 'Demos' }, q: { es: '¿Qué demos puedo probar?', en: 'Which demos can I try?' } },
  { icon: 'contact', label: { es: 'Contacto', en: 'Contact' }, q: { es: '¿Cómo te contacto?', en: 'How can I contact you?' } },
];

export const INTENTS: Intent[] = [
  {
    k: ['quien eres', 'sobre ti', 'presentate', 'cuentame quien', 'quien es', 'about you', 'who are you', 'sobre mi', 'tell me who', 'introduce yourself', 'yourself'],
    md: {
      es: '¡Hola! Soy **Mihai**, ingeniero de software de Alicante 👋\n\nHe hecho dos prácticas como desarrollador de IA, en **Orizon** y en **Beply**, tengo un producto en producción (**Mencionalia**) y estoy terminando **Ingeniería Informática en la UA**. Mi TFG es **Leo**, un asistente de voz para personas mayores que funciona en local.\n\nLo que más me gusta es construir cosas que la gente use de verdad, sobre todo con IA aplicada.',
      en: "Hi! I'm **Mihai**, a software engineer from Alicante, Spain 👋\n\nI've done two internships as an AI developer, at **Orizon** and **Beply**, I have a product in production (**Mencionalia**) and I'm finishing my **Computer Engineering degree at the University of Alicante**. My thesis is **Leo**, a voice assistant for older adults that runs locally.\n\nWhat I enjoy most is building things people actually use, especially with applied AI.",
    },
    card: 'profile',
  },
  {
    k: ['proyecto', 'proyectos', 'has hecho', 'construido', 'trabajos', 'portfolio', 'project', 'projects', 'built'],
    md: {
      es: 'Estos son mis proyectos. Pulsa cualquiera para que te cuente más:\n- **Mencionalia**: SaaS en producción que mide si ChatGPT y Gemini recomiendan tu marca.\n- **Leo**: mi TFG, un asistente de voz local para personas mayores.\n- **VoiceInvoice**: de nota de voz a factura legal en PDF.\n- Y de la carrera: **EasyCab** (Kafka), **mapeado 3D** con ROS 2, **A\\***, un juego de **Game Boy** en Z80, y modelos de deep learning (rayos X, PIB, CIFAR-10).',
      en: "Here are my projects. Tap any of them and I'll tell you more:\n- **Mencionalia**: a SaaS in production that measures whether ChatGPT and Gemini recommend your brand.\n- **Leo**: my thesis, a local voice assistant for older adults.\n- **VoiceInvoice**: from a voice note to a legal PDF invoice.\n- And from university: **EasyCab** (Kafka), **3D mapping** with ROS 2, **A\\***, a **Game Boy** game in Z80, and deep learning models (X-rays, GDP, CIFAR-10).",
    },
    card: 'projects',
  },
  {
    k: ['experiencia', 'trabajado', 'practicas', 'empresa', 'empresas', 'orizon', 'beply', 'forty', 'trabajo', 'experience', 'worked', 'internship', 'job'],
    md: {
      es: 'Tengo dos prácticas en IA y un año de soporte IT:\n- **Orizon** (sept.–nov. 2025): agente con Gemini sobre los datos de negocio, caché de entidades, Pandas, pytest y Docker.\n- **Beply** (feb.–abr. 2025): Blog AI Generator y Doc AI Scraper con LLMs, MongoDB y GraphQL.\n- **Forty Gestión** (2023–24): soporte de TPV, hardware y redes.',
      en: "I've done two AI internships and a year of IT support:\n- **Orizon** (Sep–Nov 2025): Gemini agent over business data, entity cache, Pandas, pytest and Docker.\n- **Beply** (Feb–Apr 2025): Blog AI Generator and Doc AI Scraper with LLMs, MongoDB and GraphQL.\n- **Forty Gestión** (2023–24): POS, hardware and network support.",
    },
    card: 'timeline',
  },
  {
    k: ['stack', 'tecnologias', 'habilidades', 'skills', 'sabes', 'lenguajes', 'herramientas', 'tools', 'tech', 'technologies'],
    md: {
      es: 'Mi base es **Python** para backend (FastAPI, Flask), con **PostgreSQL, MySQL y MongoDB**. En IA he trabajado con **Gemini, OpenAI, DeepSeek y Ollama**, y con Pydantic-AI y LangChain. Para calidad y despliegue uso **pytest, logging estructurado y Docker Compose**:',
      en: 'My base is **Python** for backend (FastAPI, Flask), with **PostgreSQL, MySQL and MongoDB**. On the AI side I have worked with **Gemini, OpenAI, DeepSeek and Ollama**, plus Pydantic-AI and LangChain. For quality and deployment I use **pytest, structured logging and Docker Compose**:',
    },
    card: 'stack',
  },
  {
    k: ['demo', 'demos', 'probar', 'jugar', 'play', 'try'],
    md: {
      es: '**Mencionalia** está en producción y se puede probar en mencionalia.es. **A\\*** y el juego de **Game Boy** ejecutan el código de verdad en tu navegador. Los de **rayos X**, **PIB** y **CIFAR-10** enseñan sus resultados y arquitecturas reales, y el resto son simulaciones fieles de cómo funciona cada proyecto, porque necesitan servidores, robots, GPUs o claves de API:',
      en: '**Mencionalia** is in production and you can try it at mencionalia.es. **A\\*** and the **Game Boy** game run the real code in your browser. The **X-ray**, **GDP** and **CIFAR-10** ones show their real results and architectures, and the rest are faithful simulations of how each project works, because they need servers, robots, GPUs or API keys:',
    },
    card: 'demos',
  },
  {
    k: ['contacto', 'contactar', 'email', 'correo', 'mail', 'hablar', 'contact', 'reach', 'cv', 'curriculum', 'resume'],
    md: { es: '¡Encantado de hablar! Puedes escribirme por aquí:', en: 'Happy to talk! You can reach me here:' },
    card: 'contact',
  },
  {
    k: ['idioma', 'idiomas', 'ingles', 'rumano', 'valenciano', 'english', 'languages', 'hablas', 'speak'],
    md: {
      es: 'Hablo **español** (nativo) e **inglés** (B2), y además **rumano** (nativo) y **valenciano** (C1). Puedo trabajar con documentación y equipos en inglés sin problema.',
      en: 'I speak **Spanish** (native) and **English** (B2), plus **Romanian** (native) and **Valencian** (C1). I can work with English documentation and teams without any problem.',
    },
  },
  {
    k: ['claude', 'cursor', 'ia para programar', 'como trabajas', 'workflow', 'flujo', 'how do you work', 'ai tools'],
    md: {
      es: 'Uso **Claude Code** y **Cursor** a diario: para prototipar rápido, refactorizar, escribir tests y revisar código. Este portfolio, de hecho, lo he montado así. Lo importante es saber revisar lo que genera la IA y tener tests que lo respalden.',
      en: 'I use **Claude Code** and **Cursor** daily: to prototype fast, refactor, write tests and review code. This portfolio was built that way, in fact. The key is knowing how to review what the AI generates and having tests to back it up.',
    },
  },
  {
    k: ['docker', 'pytest', 'test', 'tests', 'testing', 'calidad', 'despliegue', 'deploy', 'quality'],
    md: {
      es: 'En Orizon empaqueté el servicio con **Docker y Docker Compose** para que desarrollo y producción usaran el mismo entorno, y escribí **tests de integración con pytest** con logging estructurado. En Mencionalia uso Vitest, Vercel y colas con Inngest.',
      en: 'At Orizon I packaged the service with **Docker and Docker Compose** so development and production used the same environment, and wrote **integration tests with pytest** with structured logging. In Mencionalia I use Vitest, Vercel and Inngest queues.',
    },
  },
  {
    k: ['donde vives', 'alicante', 'ubicacion', 'remoto', 'hibrido', 'presencial', 'disponible', 'disponibilidad', 'where do you live', 'location', 'remote', 'hybrid', 'available', 'relocat'],
    md: {
      es: 'Vivo en **Alicante (España)**. He trabajado en remoto/híbrido en Orizon y en presencial en Beply. Para hablar de disponibilidad, escríbeme:',
      en: "I live in **Alicante (Spain)**. I've worked remote/hybrid at Orizon and on-site at Beply. To talk about availability, drop me a line:",
    },
    card: 'contact',
  },
  {
    k: ['diferencia', 'por que tu', 'porque tu', 'deberia contratarte', 'contratarte', 'contratar', 'why you', 'why should', 'hire you', 'hire', 'fuerte', 'puntos fuertes', 'sets you apart', 'strength'],
    md: {
      es: 'Tres cosas:\n- **Llevo cosas a producción**: Mencionalia está en marcha con usuarios reales, colas, cobros y correo transaccional.\n- **Experiencia real con LLMs** en dos empresas: agentes con herramientas, caché, generación de contenido y scraping.\n- **Soy riguroso**: tests, Docker y, en los proyectos de ML, validación cruzada y tests estadísticos antes de decir que algo "funciona mejor".',
      en: 'Three things:\n- **I ship to production**: Mencionalia is live with real users, queues, payments and transactional email.\n- **Real LLM experience** at two companies: tool-calling agents, caching, content generation and scraping.\n- **I am rigorous**: tests, Docker and, in ML projects, cross-validation and statistical tests before claiming something "works better".',
    },
  },
];

/**
 * Derivación: cuando la pregunta no se puede responder con el CV (o el LLM no está disponible),
 * no se improvisa. Se invita a escribir a Mihai con un texto fijo. "{topic}" lo propone el modelo.
 * Hay varias variantes para que no suene repetido si se derivan varias preguntas seguidas.
 */
export const DEFLECT = {
  es: {
    withTopic: [
      'Sobre {topic} prefiero contártelo yo directamente, no a través de una IA. Escríbeme y te respondo personalmente.',
      'Lo de {topic} merece una respuesta mía y no de un asistente. Si me escribes, lo hablamos con calma.',
    ],
    generic: [
      'Buena pregunta, pero prefiero respondértela yo directamente en lugar de que lo haga una IA. Escríbeme y te contesto personalmente.',
      'Eso merece una respuesta mía y no de un asistente. Si me escribes, lo hablamos con calma.',
    ],
    mailSubject: 'Pregunta desde tu portfolio',
    mailBody: 'Hola Mihai,\n\nTe escribo desde tu portfolio. Mi pregunta era:\n«{q}»\n\n',
    mailButton: '✉ Escríbeme sobre esto',
    linkedinButton: '💬 Escríbeme por LinkedIn',
  },
  en: {
    withTopic: [
      "About {topic}, I'd rather tell you myself than through an AI. Drop me a line and I'll reply personally.",
      'When it comes to {topic}, you deserve an answer from me, not from an assistant. Send me an email and we can talk it through.',
    ],
    generic: [
      "Good question, but I'd rather answer that one myself than leave it to an AI. Drop me a line and I'll reply personally.",
      'That deserves an answer from me, not from an assistant. Send me an email and we can talk it through.',
    ],
    mailSubject: 'Question from your portfolio',
    mailBody: 'Hi Mihai,\n\nI am writing from your portfolio. My question was:\n"{q}"\n\n',
    mailButton: '✉ Email me about this',
    linkedinButton: '💬 Message me on LinkedIn',
  },
};
/** Temas genéricos que el modelo puede devolver y que no aportan nada: se usa la variante sin tema. */
export const GENERIC_TOPICS = ['ese tema', 'eso', 'esa pregunta', 'that topic', 'that', 'that question'];
