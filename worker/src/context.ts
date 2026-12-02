/**
 * Contexto para el LLM, generado a partir de los mismos datos que pinta la web.
 * Así el CV solo se mantiene en un sitio (src/data).
 */
import { PROJECTS } from '../../src/data/projects';
import { EXPERIENCE } from '../../src/data/experience';
import { STACK, TECH, ALSO_USED } from '../../src/data/stack';
import { ABOUT, EDUCATION, LANGUAGES, HOW_I_WORK, NAME, EMAIL_PARTS, LINKEDIN } from '../../src/data/profile';

type Lang = 'es' | 'en';
const strip = (s: string) => s.replace(/<[^>]+>/g, '');

export function buildContext(lang: Lang): string {
  const es = lang === 'es';
  const out: string[] = [];

  out.push(`# ${NAME}`);
  out.push(es ? 'Ubicación: Alicante, España. Perfil: ingeniero de software centrado en la IA aplicada (LLMs), sobre todo con Python.' : 'Location: Alicante, Spain. Profile: software engineer focused on applied AI (LLMs), mostly with Python.');
  out.push(strip(ABOUT.big[lang]));
  ABOUT.paras[lang].forEach((p) => out.push(p));
  const channels = [EMAIL_PARTS ? 'email' : null, LINKEDIN ? 'LinkedIn' : null, 'GitHub (github.com/mas117-ua)'].filter(Boolean).join(', ');
  out.push(es ? `Contacto: ${channels}, con los botones de la web. El CV no está publicado en la web.` : `Contact: ${channels}, via the buttons on the site. The CV is not published on the site.`);

  out.push(es ? '\n## Experiencia' : '\n## Experience');
  for (const x of EXPERIENCE) {
    out.push(`- ${x.role[lang]} · ${x.company} · ${x.when[lang]} · ${x.where[lang]}. ${x.lead[lang]}`);
    x.points[lang].forEach((p) => out.push(`  - ${strip(p)}`));
  }

  out.push(es ? '\n## Proyectos' : '\n## Projects');
  for (const p of PROJECTS) {
    const code = p.private ? (es ? 'código privado' : 'private code') : p.repo;
    out.push(`- ${p.title} (${p.cat[lang]}${p.year ? ', ' + p.year : ''}; ${code}${p.live ? '; ' + p.live : ''}). ${p.tagline[lang]}. ${p.summary[lang]}`);
    out.push(`  - ${es ? 'Problema' : 'Problem'}: ${p.problem[lang]}`);
    p.built[lang].forEach((b) => out.push(`  - ${strip(b)}`));
    out.push(`  - Stack: ${p.tags.join(', ')}`);
  }

  out.push(es ? '\n## Tecnologías' : '\n## Technologies');
  for (const g of STACK) out.push(`- ${g.label[lang]}: ${g.items.map((k) => TECH[k].name).join(', ')}`);
  out.push(`- ${ALSO_USED.label[lang]}: ${ALSO_USED.items.map((k) => TECH[k].name).join(', ')}`);

  out.push(es ? '\n## Formación' : '\n## Education');
  EDUCATION.forEach((e) => out.push(`- ${e.title[lang]}: ${e.sub[lang]}`));

  out.push(es ? '\n## Idiomas' : '\n## Languages');
  out.push(LANGUAGES.map((l) => `${l.name[lang]} (${l.level[lang]})`).join(', '));

  out.push(es ? '\n## Cómo trabajo' : '\n## How I work');
  HOW_I_WORK.forEach((h) => out.push(`- ${h.title[lang]}: ${h.sub[lang]}`));

  out.push(es ? '\n## Puntos fuertes' : '\n## Strengths');
  out.push(
    es
      ? '- Llevo cosas a producción (Mencionalia). Experiencia real con LLMs en dos empresas. Rigor: tests, Docker y, en ML, validación cruzada y tests estadísticos.'
      : '- I ship to production (Mencionalia). Real LLM experience at two companies. Rigour: tests, Docker and, in ML, cross-validation and statistical tests.',
  );

  return out.join('\n');
}
