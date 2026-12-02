/**
 * Guion de la demo de Leo. Es una conversación de ejemplo (paciente ficticia), pero sigue la lógica real
 * del orquestador (src/agents/orchestrator.py del repo leo-gds):
 *  - turnos_antes_primera = 2 y turnos_entre = 2 (cuándo se puede colar una pregunta GDS-15),
 *  - ítems en anchura, variantes literales de config/gds15_questions.yaml,
 *  - triaje de evasión (gemma) y análisis diferido en lote (qwen 14B, T=0) tras 90 s de inactividad.
 * Leo solo habla español; en la versión inglesa se muestra una traducción debajo.
 */

export type Agent = 'orquestador' | 'conversacion' | 'decisor' | 'formulador' | 'evasion' | 'analizador';
export type ItemState = 'asked' | 'queued' | 'evaded' | 'sym' | 'nosym';
type Bi = { es: string; en: string };

export type Step = {
  leo?: string;
  leoEn?: string;
  user?: string;
  userEn?: string;
  /** Mensaje del sistema (no lo ve la paciente). */
  system?: Bi;
  trace: { agent: Agent; text: Bi }[];
  items?: Record<number, ItemState>;
};

export const AGENTS: Record<Agent, { name: Bi; model: string }> = {
  orquestador: { name: { es: 'Orquestador', en: 'Orchestrator' }, model: 'Python' },
  conversacion: { name: { es: 'Conversación', en: 'Conversation' }, model: 'gemma · T=0,6' },
  decisor: { name: { es: 'Decisor', en: 'Decider' }, model: 'gemma · T=0' },
  formulador: { name: { es: 'Formulador', en: 'Formulator' }, model: 'gemma · T=0,6' },
  evasion: { name: { es: 'Evasión', en: 'Evasion' }, model: 'gemma · T=0' },
  analizador: { name: { es: 'Analizador', en: 'Analyzer' }, model: 'qwen2.5 14B · T=0' },
};

/** Nombre corto de los 15 ítems del GDS-15 (como en el panel del médico). */
export const ITEMS: Bi[] = [
  { es: 'Satisfacción vital', en: 'Life satisfaction' },
  { es: 'Abandono de actividades', en: 'Dropped activities' },
  { es: 'Sensación de vacío', en: 'Feeling of emptiness' },
  { es: 'Aburrimiento', en: 'Boredom' },
  { es: 'Buen humor', en: 'Good spirits' },
  { es: 'Temor a algo malo', en: 'Fear of something bad' },
  { es: 'Felicidad', en: 'Happiness' },
  { es: 'Desamparo', en: 'Helplessness' },
  { es: 'Retraimiento social', en: 'Social withdrawal' },
  { es: 'Quejas de memoria', en: 'Memory complaints' },
  { es: 'Ilusión por vivir', en: 'Joy in being alive' },
  { es: 'Sentirse inútil', en: 'Feeling worthless' },
  { es: 'Energía', en: 'Energy' },
  { es: 'Desesperanza', en: 'Hopelessness' },
  { es: 'Comparación con otros', en: 'Comparison with others' },
];

const noGds = (turn: number): Step['trace'][number] => ({
  agent: 'orquestador',
  text: {
    es: `Turno ${turn} · todavía no toca pregunta del GDS-15`,
    en: `Turn ${turn} · not yet time for a GDS-15 question`,
  },
});
const conv: Step['trace'][number] = {
  agent: 'conversacion',
  text: {
    es: 'Charla empática. Este agente no sabe que existe el cuestionario.',
    en: 'Empathetic small talk. This agent does not know the questionnaire exists.',
  },
};

export const SCRIPT: Step[] = [
  {
    leo: '¡Buenos días, Carmen! ¿Qué tal ha amanecido hoy?',
    leoEn: 'Good morning, Carmen! How did you wake up today?',
    user: 'Bien, hijo, aquí con mi café. Un poco cansada, que he dormido regular.',
    userEn: "Fine, dear, here with my coffee. A bit tired, I didn't sleep well.",
    trace: [noGds(1), conv],
  },
  {
    leo: 'Vaya, las noches malas se notan al día siguiente. ¿Le pasa a menudo o ha sido cosa de anoche?',
    leoEn: 'Oh, bad nights take their toll the next day. Does it happen often or was it just last night?',
    user: 'Últimamente bastante. Me despierto a las cuatro y ya no hay manera.',
    userEn: "Quite often lately. I wake up at four and there's no going back to sleep.",
    trace: [noGds(2), conv],
  },
  {
    leo: 'Qué pesadez, despertarse tan temprano. Y cambiando de tema, Carmen: ¿sigue haciendo esas cosas que tanto le gustaban?',
    leoEn: "What a nuisance, waking up so early. And changing the subject, Carmen: do you still do those things you used to love?",
    user: 'Antes iba al grupo de costura los martes, pero ya no voy. No me apetece.',
    userEn: "I used to go to the sewing group on Tuesdays, but I don't go anymore. I don't feel like it.",
    trace: [
      { agent: 'orquestador', text: { es: 'Turno 3 · toca pregunta. Siguiente ítem en anchura: 2 (abandono de actividades).', en: 'Turn 3 · question time. Next item, breadth-first: 2 (dropped activities).' } },
      { agent: 'decisor', text: { es: '¿Buen momento? Sí. Elige la variante «¿Sigue haciendo esas cosas que tanto le gustaban?».', en: 'Good moment? Yes. Picks the variant "Do you still do those things you used to love?".' } },
      { agent: 'formulador', text: { es: 'Teje reacción + conector de cambio de tema + pregunta casi literal del banco.', en: 'Weaves a reaction + a topic-change connector + the near-literal bank question.' } },
    ],
    items: { 2: 'asked' },
  },
  {
    leo: 'Entiendo. El grupo de costura sonaba a buen plan. ¿Qué hacían allí?',
    leoEn: 'I see. The sewing group sounded like a nice plan. What did you do there?',
    user: 'Pues charlar, hacer punto… Estaban mis amigas de siempre.',
    userEn: 'Chatting, knitting… My lifelong friends were there.',
    trace: [
      { agent: 'evasion', text: { es: 'Triaje: la respuesta aborda el tema → se encola para el análisis diferido.', en: 'Triage: the answer addresses the topic → queued for deferred analysis.' } },
      { agent: 'orquestador', text: { es: 'Siguiente pregunta GDS dentro de 2 turnos, como mínimo.', en: 'Next GDS question in 2 turns at the earliest.' } },
      conv,
    ],
    items: { 2: 'queued' },
  },
  {
    leo: 'Seguro que ellas también la echan de menos. ¿Ha hablado con alguna últimamente?',
    leoEn: 'I am sure they miss you too. Have you spoken to any of them lately?',
    user: 'Con la Mari, por teléfono, el domingo. Me hizo reír un rato.',
    userEn: 'With Mari, on the phone, on Sunday. She made me laugh for a while.',
    trace: [noGds(5), conv],
  },
  {
    leo: '¡Qué bien, una buena risa con una amiga vale oro! Oiga, Carmen, ¿hay algo que le haga ilusión estos días?',
    leoEn: 'How nice, a good laugh with a friend is priceless! Tell me, Carmen, is there anything you are looking forward to these days?',
    user: 'Ilusión… Mi nieta viene en Navidad, eso sí. Lo demás, pues ahí va.',
    userEn: 'Looking forward… My granddaughter is coming at Christmas, that yes. The rest, well, it goes on.',
    trace: [
      { agent: 'orquestador', text: { es: 'Turno 6 · toca pregunta: ítem 1 (satisfacción vital).', en: 'Turn 6 · question time: item 1 (life satisfaction).' } },
      { agent: 'decisor', text: { es: 'Buen momento: viene de un recuerdo positivo. Variante «¿Hay algo que le haga ilusión estos días?».', en: 'Good moment: it follows a positive memory. Variant "Is there anything you are looking forward to these days?".' } },
      { agent: 'formulador', text: { es: 'Reacción a la llamada + pregunta del banco.', en: 'Reacts to the phone call + bank question.' } },
    ],
    items: { 1: 'asked' },
  },
  {
    leo: '¡Qué alegría que venga su nieta! ¿Qué le gustaría hacer con ella?',
    leoEn: 'How lovely that your granddaughter is coming! What would you like to do with her?',
    user: 'Hacerle croquetas, que le encantan. Si me dan las fuerzas, claro.',
    userEn: 'Make her croquettes, she loves them. If I have the strength, of course.',
    trace: [
      { agent: 'evasion', text: { es: 'Aborda el tema → se encola.', en: 'Addresses the topic → queued.' } },
      conv,
    ],
    items: { 1: 'queued' },
  },
  {
    leo: 'Las croquetas de abuela no tienen rival. Hablando de fuerzas, ¿cómo se encuentra de fuerzas últimamente?',
    leoEn: "Grandma's croquettes are unbeatable. Speaking of strength, how have you been feeling energy-wise lately?",
    user: 'Pocas, la verdad. Con la casa y la compra ya acabo agotada.',
    userEn: 'Not much, honestly. With the housework and the shopping I end up exhausted.',
    trace: [
      { agent: 'orquestador', text: { es: 'Turno 8 · toca pregunta: ítem 13 (energía).', en: 'Turn 8 · question time: item 13 (energy).' } },
      { agent: 'decisor', text: { es: 'Elige la variante que engancha con lo que acaba de decir («fuerzas»).', en: 'Picks the variant that hooks onto what she just said ("strength").' } },
      { agent: 'formulador', text: { es: 'Conector natural: «Hablando de fuerzas…».', en: 'Natural connector: "Speaking of strength…".' } },
    ],
    items: { 13: 'asked' },
  },
  {
    leo: 'Normal que canse, la casa da mucho trabajo. ¿Le echa alguien una mano?',
    leoEn: 'No wonder it tires you, a house is a lot of work. Does anyone give you a hand?',
    user: 'Mi hijo viene los sábados y me sube la compra.',
    userEn: 'My son comes on Saturdays and carries the shopping up for me.',
    trace: [{ agent: 'evasion', text: { es: 'Aborda el tema → se encola.', en: 'Addresses the topic → queued.' } }, conv],
    items: { 13: 'queued' },
  },
  {
    leo: 'Qué buen hijo. Y dígame, ¿le inquieta algo que pueda pasar?',
    leoEn: 'What a good son. And tell me, does anything that might happen worry you?',
    user: 'Bah, eso mejor ni pensarlo. ¿Ha visto qué tiempo más bueno hace hoy?',
    userEn: "Bah, better not to think about it. Have you seen what lovely weather we're having today?",
    trace: [
      { agent: 'orquestador', text: { es: 'Turno 10 · toca pregunta: ítem 6 (temor a que pase algo malo).', en: 'Turn 10 · question time: item 6 (fear that something bad will happen).' } },
      { agent: 'decisor', text: { es: 'Variante «¿Le inquieta algo que pueda pasar?».', en: 'Variant "Does anything that might happen worry you?".' } },
      { agent: 'formulador', text: { es: 'Pregunta del banco tras una reacción breve.', en: 'Bank question after a short reaction.' } },
    ],
    items: { 6: 'asked' },
  },
  {
    leo: '¡Sí, hace un día precioso! ¿Le da el sol en casa por la mañana?',
    leoEn: 'Yes, it is a beautiful day! Does the sun come into your home in the morning?',
    user: 'Por la mañana, sí. Me siento ahí con mi café.',
    userEn: 'In the morning, yes. I sit there with my coffee.',
    trace: [
      { agent: 'evasion', text: { es: 'La respuesta esquiva el tema → evasión 1 de 3. El ítem 6 se reintentará más adelante con otra variante; no se insiste ahora.', en: 'The answer dodges the topic → evasion 1 of 3. Item 6 will be retried later with another variant; Leo does not push now.' } },
      { agent: 'conversacion', text: { es: 'Sigue el tema que propone Carmen.', en: "Follows the topic Carmen brings up." } },
    ],
    items: { 6: 'evaded' },
  },
  {
    system: {
      es: '90 s sin actividad · el orquestador lanza el análisis diferido de la cola',
      en: '90 s of inactivity · the orchestrator runs the deferred analysis of the queue',
    },
    trace: [
      { agent: 'analizador', text: { es: 'Ítem 2 · «ya no voy. No me apetece» → síntoma · confianza 0,93', en: 'Item 2 · "I don\'t go anymore. I don\'t feel like it" → symptom · confidence 0.93' } },
      { agent: 'analizador', text: { es: 'Ítem 1 · «Mi nieta viene en Navidad… Lo demás, pues ahí va» → sin síntoma · confianza 0,68 (por encima del umbral de 0,6)', en: 'Item 1 · "My granddaughter is coming at Christmas… The rest, well, it goes on" → no symptom · confidence 0.68 (above the 0.6 threshold)' } },
      { agent: 'analizador', text: { es: 'Ítem 13 (positivo: «¿Se siente lleno de energía?») · «Pocas… acabo agotada» → NO → síntoma · confianza 0,95. La polaridad se comprueba contra el literal.', en: 'Item 13 (positive: "Do you feel full of energy?") · "Not much… I end up exhausted" → NO → symptom · confidence 0.95. Polarity is checked against the literal.' } },
      { agent: 'orquestador', text: { es: 'Se guarda todo en SQLite. Quedan 11 ítems y el 6 pendiente de reintento: la escala sigue en próximas sesiones. Carmen no ve nada de esto; solo el médico, en su panel.', en: 'Everything is saved to SQLite. 11 items remain plus item 6 to retry: the scale continues in later sessions. Carmen sees none of this; only the doctor does, in their dashboard.' } },
    ],
    items: { 2: 'sym', 1: 'nosym', 13: 'sym' },
  },
];
