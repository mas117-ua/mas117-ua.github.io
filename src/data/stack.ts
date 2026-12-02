import type { L } from '../i18n/ui';

export type Tech = {
  name: string;
  /** Fichero en /public/icons (sin extensión). */
  icon?: string;
  /** Icono de un solo color: se invierte en modo oscuro. */
  mono?: boolean;
  /** Si no hay icono, se muestra este texto. */
  letter?: string;
};

export const TECH: Record<string, Tech> = {
  python: { name: 'Python', icon: 'python' },
  fastapi: { name: 'FastAPI', icon: 'fastapi' },
  flask: { name: 'Flask', icon: 'flask', mono: true },
  graphql: { name: 'GraphQL', icon: 'graphql' },
  postgres: { name: 'PostgreSQL', icon: 'postgres' },
  mysql: { name: 'MySQL', icon: 'mysql' },
  mongodb: { name: 'MongoDB', icon: 'mongodb' },
  supabase: { name: 'Supabase', icon: 'supabase' },
  kafka: { name: 'Kafka', icon: 'kafka', mono: true },
  pytest: { name: 'pytest', icon: 'pytest' },
  git: { name: 'Git', icon: 'git' },
  docker: { name: 'Docker', icon: 'docker' },
  pandas: { name: 'Pandas', icon: 'pandas' },
  numpy: { name: 'NumPy', icon: 'numpy' },
  tf: { name: 'TensorFlow', icon: 'tf' },
  keras: { name: 'Keras', icon: 'keras' },
  gemini: { name: 'Gemini', icon: 'gemini', mono: true },
  openai: { name: 'OpenAI API', icon: 'openai', mono: true },
  ollama: { name: 'Ollama', icon: 'ollama', mono: true },
  deepseek: { name: 'DeepSeek', letter: 'DS' },
  langchain: { name: 'LangChain', icon: 'langchain', mono: true },
  pydantic: { name: 'Pydantic-AI', icon: 'pydantic', mono: true },
  claude: { name: 'Claude Code', icon: 'claude', mono: true },
  cursor: { name: 'Cursor', letter: '⌘' },
  java: { name: 'Java', icon: 'java' },
  cpp: { name: 'C++', icon: 'cpp' },
  csharp: { name: 'C#', icon: 'csharp' },
  ts: { name: 'TypeScript', icon: 'ts' },
  nextjs: { name: 'Next.js', icon: 'nextjs', mono: true },
  jira: { name: 'Jira', icon: 'jira' },
  ros: { name: 'ROS 2', icon: 'ros', mono: true },
  flutter: { name: 'Flutter', icon: 'flutter' },
  androidstudio: { name: 'Android Studio', icon: 'androidstudio' },
};

export const STACK: { label: L; items: string[] }[] = [
  { label: { es: 'Lenguajes', en: 'Languages' }, items: ['python', 'java', 'cpp', 'csharp'] },
  { label: { es: 'Backend', en: 'Backend' }, items: ['fastapi', 'flask', 'graphql'] },
  { label: { es: 'Bases de datos', en: 'Databases' }, items: ['postgres', 'mysql', 'mongodb', 'supabase'] },
  { label: { es: 'IA y LLMs', en: 'AI & LLMs' }, items: ['gemini', 'openai', 'ollama', 'deepseek', 'langchain', 'pydantic'] },
  { label: { es: 'Datos y ML', en: 'Data & ML' }, items: ['pandas', 'numpy', 'tf', 'keras'] },
  { label: { es: 'DevOps y calidad', en: 'DevOps & quality' }, items: ['docker', 'pytest', 'git'] },
  { label: { es: 'Desarrollo con IA', en: 'AI-assisted dev' }, items: ['claude', 'cursor'] },
];

/** Otras tecnologías con las que ha trabajado en proyectos: van en un bloque aparte. */
export const ALSO_USED: { label: L; items: string[] } = {
  label: { es: 'También he trabajado con', en: 'I have also worked with' },
  items: ['ts', 'nextjs', 'flutter', 'androidstudio', 'kafka'],
};
