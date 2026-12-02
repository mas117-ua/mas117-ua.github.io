import type { L, Kind } from '../i18n/ui';

export type Project = {
  slug: string;
  title: string;
  cat: L;
  year: string;
  emoji: string;
  /** Fondo de la tarjeta del carrusel del chat. */
  bg: string;
  kind: Kind;
  featured?: boolean;
  tagline: L;
  summary: L;
  problem: L;
  built: { es: string[]; en: string[] };
  tags: string[];
  repo?: string;
  private?: boolean;
  live?: string;
  badge?: L;
  /** Palabras (sin tildes, en minúsculas) que el chat reconoce para este proyecto. */
  keywords: string[];
};

const GH = 'https://github.com/mas117-ua/';

export const PROJECTS: Project[] = [
  {
    slug: 'mencionalia',
    title: 'Mencionalia',
    cat: { es: 'Producto SaaS', en: 'SaaS product' },
    year: '2026',
    emoji: '📈',
    bg: 'linear-gradient(160deg,#1e293b,#0f766e)',
    kind: 'live',
    featured: true,
    tagline: { es: 'Visibilidad de marcas en asistentes de IA', en: 'Brand visibility in AI assistants' },
    summary: {
      es: 'Mide si ChatGPT y Gemini recomiendan una marca, frente a qué competidores y con qué fuentes, y propone un plan de acción.',
      en: 'Measures whether ChatGPT and Gemini recommend a brand, against which competitors and citing which sources, and proposes an action plan.',
    },
    problem: {
      es: 'Cada vez más gente pregunta a ChatGPT o Gemini qué producto comprar o qué empresa contratar, en lugar de buscar en Google. Las marcas no saben si aparecen en esas respuestas ni por qué aparece su competencia.',
      en: "More and more people ask ChatGPT or Gemini which product to buy or which company to hire instead of searching Google. Brands don't know whether they show up in those answers or why their competitors do.",
    },
    built: {
      es: [
        'Escaneos que lanzan baterías de prompts a <b>ChatGPT y Gemini</b> y extraen menciones, posición, competidores y fuentes citadas.',
        'Una <b>puntuación de visibilidad</b> por asistente y un plan de acción con lo que conviene publicar o mejorar.',
        'Trabajos en segundo plano con <b>colas de Inngest</b>, datos y autenticación en <b>Supabase</b> y despliegue en Vercel.',
        'Producto completo en producción: cobros, correo transaccional y tests con Vitest.',
      ],
      en: [
        'Scans that send batteries of prompts to <b>ChatGPT and Gemini</b> and extract mentions, ranking, competitors and cited sources.',
        'A <b>visibility score</b> per assistant and an action plan with what to publish or improve.',
        'Background jobs with <b>Inngest queues</b>, data and auth on <b>Supabase</b>, deployed on Vercel.',
        'A complete product in production: payments, transactional email and Vitest tests.',
      ],
    },
    tags: ['Next.js', 'TypeScript', 'Supabase', 'Inngest', 'OpenAI', 'Gemini'],
    private: true,
    live: 'https://mencionalia.es',
    badge: { es: '🟢 En producción · mencionalia.es', en: '🟢 In production · mencionalia.es' },
    keywords: ['mencionalia', 'visibilia', 'geo', 'saas', 'visibilidad', 'visibility', 'marca', 'brand'],
  },
  {
    slug: 'leo',
    title: 'Leo',
    cat: { es: 'TFG · LLM local', en: 'Thesis · local LLM' },
    year: '2026',
    emoji: '👴',
    bg: 'linear-gradient(160deg,#14532d,#365314)',
    kind: 'sim',
    featured: true,
    tagline: { es: 'Asistente de voz local para personas mayores', en: 'Local voice assistant for older adults' },
    summary: {
      es: 'Conversa por voz, 100 % en local, y administra la escala de depresión geriátrica GDS-15 con preguntas indirectas dentro de una charla normal. El resultado solo lo ve el médico.',
      en: 'Talks by voice, 100% locally, and administers the GDS-15 geriatric depression scale through indirect questions within an ordinary chat. Only the doctor sees the result.',
    },
    problem: {
      es: 'Muchas personas mayores pasan mucho tiempo solas y la depresión geriátrica se detecta tarde. Un cuestionario clínico directo resulta frío, y mandar conversaciones privadas a la nube no es aceptable.',
      en: "Many older adults spend a lot of time alone and geriatric depression is detected late. A direct clinical questionnaire feels cold, and sending private conversations to the cloud isn't acceptable.",
    },
    built: {
      es: [
        'Sistema <b>multiagente</b> (PydanticAI sobre Ollama): el agente que conversa <b>no sabe</b> que existe el cuestionario; un decisor elige el momento y un formulador cuela la pregunta indirecta.',
        '<b>Dos modelos locales:</b> Gemma 3 4B para conversar y Qwen 2.5 14B (temperatura 0) como analizador silencioso. El análisis se hace en diferido y en lote para que ambos quepan en una GPU de 8 GB.',
        'Banco de unas 15 preguntas indirectas por ítem, <b>voz manos libres</b> (Whisper + Kokoro), SQLite para retomar la escala entre sesiones y dos webs: paciente y médico.',
        'Evaluación reproducible con <b>pacientes sintéticos</b> y un juez automático: el recall sube del 54,3 % al 92,9 % con el analizador de 14B y la calidad conversacional, de 6,4 a 9,6.',
      ],
      en: [
        '<b>Multi-agent</b> system (PydanticAI on Ollama): the agent that chats <b>does not know</b> the questionnaire exists; a decider picks the moment and a formulator slips in the indirect question.',
        '<b>Two local models:</b> Gemma 3 4B to chat and Qwen 2.5 14B (temperature 0) as a silent analyzer. Analysis is deferred and batched so both fit in an 8 GB GPU.',
        'A bank of about 15 indirect questions per item, <b>hands-free voice</b> (Whisper + Kokoro), SQLite to resume the scale across sessions and two web apps: patient and doctor.',
        'Reproducible evaluation with <b>synthetic patients</b> and an automatic judge: recall rises from 54.3% to 92.9% with the 14B analyzer and conversational quality from 6.4 to 9.6.',
      ],
    },
    tags: ['Python', 'PydanticAI', 'Ollama', 'Gemma 3', 'Qwen 2.5', 'Whisper', 'Kokoro TTS', 'SQLite'],
    private: true,
    badge: { es: '🎓 TFG · Universidad de Alicante', en: '🎓 Thesis · University of Alicante' },
    keywords: ['leo', 'tfg', 'gds', 'mayores', 'elderly', 'thesis', 'gemma', 'voz', 'voice'],
  },
  {
    slug: 'voiceinvoice',
    title: 'VoiceInvoice',
    cat: { es: 'MVP móvil', en: 'Mobile MVP' },
    year: '2026',
    emoji: '🧾',
    bg: 'linear-gradient(160deg,#1e3a8a,#3b0764)',
    kind: 'sim',
    featured: true,
    tagline: { es: 'De nota de voz a factura legal', en: 'From voice note to legal invoice' },
    summary: {
      es: 'Un fontanero graba una nota de voz al acabar el trabajo. Gemini la escucha y la convierte en datos estructurados, y la app genera la factura en PDF con los datos que exige la normativa española. Es un MVP pequeño.',
      en: 'A plumber records a voice note after finishing a job. Gemini listens to it and turns it into structured data, and the app generates the PDF invoice with the details Spanish regulations require. A small MVP.',
    },
    problem: {
      es: 'Los autónomos de oficios hacen las facturas de noche y a mano, o las acumulan. Rellenar formularios en el móvil con las manos sucias no funciona.',
      en: "Tradespeople do their invoices at night by hand, or let them pile up. Filling in forms on a phone with dirty hands doesn't work.",
    },
    built: {
      es: [
        'App <b>Flutter</b> con un solo botón que graba la nota de voz y la envía a un backend <b>FastAPI</b> desplegado en Render.',
        '<b>Gemini 2.5 Flash</b> procesa el audio directamente, en modo JSON: cliente y conceptos (mano de obra, material o desplazamiento) con cantidad, precio e IVA. Reglas de negocio para el IVA incluido y los precios que no se mencionan.',
        '<b>Factura en PDF</b> con ReportLab (número de serie correlativo y datos fiscales del emisor), guardada en <b>Supabase</b> (PostgreSQL y Storage). 58 tests con pytest.',
      ],
      en: [
        'One-button <b>Flutter</b> app that records the voice note and sends it to a <b>FastAPI</b> backend deployed on Render.',
        '<b>Gemini 2.5 Flash</b> processes the audio directly, in JSON mode: client and line items (labour, materials or travel) with quantity, price and VAT. Business rules for VAT-inclusive prices and unmentioned prices.',
        '<b>PDF invoice</b> with ReportLab (sequential invoice number and issuer tax details), stored in <b>Supabase</b> (PostgreSQL and Storage). 58 pytest tests.',
      ],
    },
    tags: ['Flutter', 'FastAPI', 'Gemini', 'Supabase', 'ReportLab', 'pytest'],
    private: true,
    badge: { es: '📱 Flutter + FastAPI', en: '📱 Flutter + FastAPI' },
    keywords: ['voiceinvoice', 'factura', 'invoice', 'flutter', 'fontanero', 'plumber'],
  },
  {
    slug: 'easycab',
    title: 'EasyCab',
    cat: { es: 'Sistemas distribuidos', en: 'Distributed systems' },
    year: '2024/25',
    emoji: '🚕',
    bg: 'linear-gradient(160deg,#713f12,#a16207)',
    kind: 'sim',
    tagline: { es: 'Taxis autónomos coordinados con Kafka', en: 'Autonomous taxis coordinated with Kafka' },
    summary: {
      es: 'Flota de taxis autónomos en una ciudad simulada con Kafka, sockets con SSL/TLS, API REST y autenticación por tokens.',
      en: 'A fleet of autonomous taxis in a simulated city using Kafka, SSL/TLS sockets, a REST API and token authentication.',
    },
    problem: {
      es: 'Coordinar en tiempo real muchos taxis y clientes que entran y salen del sistema, sin un punto central que se caiga y se lleve todo por delante.',
      en: 'Coordinating many taxis and customers joining and leaving the system in real time, without a single point of failure taking everything down.',
    },
    built: {
      es: [
        'Central, registro, control de tráfico, taxis y sensores como <b>procesos independientes</b> que se comunican por <b>topics de Kafka</b>.',
        'Mapa de 20×20 con bordes que dan la vuelta: la central asigna taxis a clientes y cada taxi calcula su ruta y publica su posición.',
        'Seguridad: <b>SSL/TLS</b> en las comunicaciones, autenticación por <b>tokens</b>, cifrado <b>AES-GCM</b> y registro de auditoría.',
        'Módulo de tráfico conectado a la <b>API de OpenWeather</b> que hace volver a los taxis si hace mal tiempo, y <b>API REST en Flask</b> con un front-end de seguimiento.',
      ],
      en: [
        'Central, registry, traffic control, taxis and sensors as <b>independent processes</b> talking through <b>Kafka topics</b>.',
        '20×20 map with wrap-around edges: the central assigns taxis to customers and each taxi computes its route and publishes its position.',
        'Security: <b>SSL/TLS</b> on communications, <b>token</b> authentication, <b>AES-GCM</b> encryption and audit logging.',
        'Traffic module wired to the <b>OpenWeather API</b> that recalls taxis in bad weather, plus a <b>Flask REST API</b> with a tracking front-end.',
      ],
    },
    tags: ['Python', 'Kafka', 'Flask', 'SSL/TLS'],
    repo: GH + '-EasyCab',
    keywords: ['easycab', 'taxi', 'taxis', 'kafka', 'distribuid'],
  },
  {
    slug: 'mapping-3d',
    title: '3D Indoor Mapping',
    cat: { es: 'Robótica · ROS 2', en: 'Robotics · ROS 2' },
    year: '',
    emoji: '🤖',
    bg: 'linear-gradient(160deg,#312e81,#1e1b4b)',
    kind: 'sim',
    tagline: { es: 'Reconstrucción 3D de interiores con un TurtleBot', en: '3D indoor reconstruction with a TurtleBot' },
    summary: {
      es: 'Mapa 3D de una casa hecho por un TurtleBot simulado en Gazebo: cada captura del Kinect se alinea con la anterior usando PCL (keypoints, RANSAC e ICP).',
      en: 'A 3D map of a house built by a simulated TurtleBot in Gazebo: each Kinect capture is aligned with the previous one using PCL (keypoints, RANSAC and ICP).',
    },
    problem: {
      es: 'Cada captura de la cámara de profundidad ve solo un trozo de la habitación y con ruido. Hay que alinearlas entre sí para obtener un mapa 3D coherente.',
      en: 'Each depth-camera capture only sees part of the room, with noise. They must be aligned with each other to obtain a coherent 3D map.',
    },
    built: {
      es: [
        'Nodo de <b>ROS 2</b> en C++ que recibe las nubes del Kinect mientras un TurtleBot3 recorre una casa simulada en <b>Gazebo</b>.',
        'Preprocesado con <b>VoxelGrid</b> (de más de 300.000 puntos por captura a una nube manejable) y estimación de normales.',
        'Keypoints <b>ISS3D o Harris3D</b> y descriptores <b>FPFH o PFH</b>, elegibles al arrancar el nodo.',
        'Alineación gruesa con <b>RANSAC</b> sobre correspondencias recíprocas y refinado con <b>ICP</b>. Se restringe el movimiento al plano del robot y se descartan saltos imposibles.',
      ],
      en: [
        '<b>ROS 2</b> node in C++ that receives Kinect clouds while a TurtleBot3 drives around a simulated house in <b>Gazebo</b>.',
        'Preprocessing with <b>VoxelGrid</b> (from 300,000+ points per capture down to a manageable cloud) and normal estimation.',
        '<b>ISS3D or Harris3D</b> keypoints and <b>FPFH or PFH</b> descriptors, selectable when the node starts.',
        'Coarse alignment with <b>RANSAC</b> over reciprocal correspondences, refined with <b>ICP</b>. Motion is constrained to the robot plane and impossible jumps are discarded.',
      ],
    },
    tags: ['C++', 'ROS 2', 'PCL', 'Gazebo'],
    repo: GH + '3D-Indoor-Mapping-with-TurtleBot-PCL',
    keywords: ['3d', 'ros', 'turtlebot', 'mapping', 'pcl', 'robot', 'nube de puntos', 'point cloud'],
  },
  {
    slug: 'xray',
    title: 'Neumonía en rayos X',
    cat: { es: 'Deep learning', en: 'Deep learning' },
    year: '2025',
    emoji: '🩻',
    bg: 'linear-gradient(160deg,#0c4a6e,#082f49)',
    kind: 'data',
    tagline: { es: 'CNN para detectar neumonía en radiografías', en: 'A CNN that detects pneumonia in X-rays' },
    summary: {
      es: 'CNN que detecta neumonía con AUC 0,9925, con validación cruzada de 10 pliegues y tests de Wilcoxon para comparar modelos.',
      en: 'A CNN that detects pneumonia with 0.9925 AUC, using 10-fold cross-validation and Wilcoxon tests to compare models.',
    },
    problem: {
      es: 'Clasificar radiografías de tórax como normales o con neumonía, y demostrar con estadística (no con una sola ejecución) que un modelo es mejor que otro.',
      en: 'Classifying chest X-rays as normal or pneumonia, and proving with statistics (not a single run) that one model beats another.',
    },
    built: {
      es: [
        'Torneo de arquitecturas CNN partiendo de <b>LeNet-5</b>, con y sin aumento de datos.',
        '<b>Validación cruzada estratificada de 10 pliegues</b> y <b>test de Wilcoxon</b> para decidir qué diferencias son significativas.',
        'Modelo final con <b>AUC 0,9925</b> en validación cruzada, significativamente mejor que la base (Wilcoxon, p = 0,0098).',
      ],
      en: [
        'A tournament of CNN architectures starting from <b>LeNet-5</b>, with and without data augmentation.',
        '<b>Stratified 10-fold cross-validation</b> and the <b>Wilcoxon test</b> to decide which differences are significant.',
        'Final model with <b>0.9925 AUC</b> under cross-validation, significantly better than the baseline (Wilcoxon, p = 0.0098).',
      ],
    },
    tags: ['Keras', 'CNN', 'scikit-learn'],
    repo: GH + 'chest-xray-pneumonia-cnn',
    keywords: ['neumonia', 'pneumonia', 'rayos', 'xray', 'x-ray', 'radiograf'],
  },
  {
    slug: 'gameboy',
    title: 'Game Boy Shooter',
    cat: { es: 'Ensamblador Z80', en: 'Z80 assembly' },
    year: '2024/25',
    emoji: '🎮',
    bg: 'linear-gradient(160deg,#3f6212,#1a2e05)',
    kind: 'real',
    tagline: { es: 'Un juego de naves en ensamblador', en: 'A shoot-em-up in assembly' },
    summary: {
      es: 'Shooter de naves de 6 niveles escrito en ensamblador Z80 para Game Boy. Se juega en el navegador con un emulador.',
      en: 'A 6-level space shooter written in Z80 assembly for the Game Boy. Playable in the browser through an emulator.',
    },
    problem: {
      es: 'Hacer un juego fluido en una máquina de 1989 con 8 KB de RAM, sin sistema operativo ni librerías: solo registros, interrupciones y la memoria de vídeo.',
      en: 'Making a smooth game on a 1989 machine with 8 KB of RAM, no OS and no libraries: just registers, interrupts and video memory.',
    },
    built: {
      es: [
        'Juego completo en <b>ensamblador Z80</b>: nave, disparos, enemigos con distintos patrones, puntuación y 6 niveles.',
        'Sprites dibujados con la <b>OAM</b>, uso de las <b>interrupciones</b> del hardware y todo el estado en la WRAM.',
        'Trabajo en equipo (SergiGames). La ROM compilada se juega aquí, en un emulador de Game Boy escrito en TypeScript.',
      ],
      en: [
        'A complete game in <b>Z80 assembly</b>: ship, bullets, enemies with different patterns, scoring and 6 levels.',
        'Sprites drawn through the <b>OAM</b>, hardware <b>interrupts</b> and all game state in WRAM.',
        'Team project (SergiGames). The compiled ROM is playable here, in a Game Boy emulator written in TypeScript.',
      ],
    },
    tags: ['Z80', 'Game Boy', 'Assembly'],
    repo: GH + 'Gameboy-game-assembly-Z80',
    keywords: ['game boy', 'gameboy', 'z80', 'ensamblador', 'assembly', 'juego', 'game'],
  },
  {
    slug: 'pib',
    title: 'PIB con tweets',
    cat: { es: 'NLP multimodal', en: 'Multimodal NLP' },
    year: '2025',
    emoji: '📊',
    bg: 'linear-gradient(160deg,#7c2d12,#431407)',
    kind: 'data',
    tagline: { es: 'Predecir la economía leyendo Twitter', en: 'Forecasting the economy by reading Twitter' },
    summary: {
      es: 'Predice el PIB de la Comunitat Valenciana uniendo tweets (BiLSTM) y el PIB anterior: el MAE baja de 5,95 a 1,90. Explicado con LIME.',
      en: "Predicts the Valencian Community's GDP by combining tweets (BiLSTM) with the previous GDP: MAE drops from 5.95 to 1.90. Explained with LIME.",
    },
    problem: {
      es: 'Los datos oficiales del PIB llegan con retraso. ¿Se puede anticipar su variación trimestral a partir de lo que la gente escribe en redes?',
      en: 'Official GDP figures arrive late. Can the quarterly change be anticipated from what people write on social media?',
    },
    built: {
      es: [
        'Preprocesado de tweets con <b>NLTK</b> y embeddings.',
        'Modelo <b>multimodal</b>: una BiLSTM para el texto y una rama numérica para el PIB anterior.',
        'El MAE baja de <b>5,95 a 1,90</b> frente al modelo solo de texto. <b>LIME</b> muestra qué palabras pesan en cada predicción.',
      ],
      en: [
        'Tweet preprocessing with <b>NLTK</b> and embeddings.',
        '<b>Multimodal</b> model: a BiLSTM for text and a numeric branch for the previous GDP.',
        'MAE drops from <b>5.95 to 1.90</b> compared with the text-only model. <b>LIME</b> shows which words drive each prediction.',
      ],
    },
    tags: ['Keras', 'BiLSTM', 'LIME', 'NLTK'],
    repo: GH + 'pib-comunitat-valenciana-dl',
    keywords: ['pib', 'gdp', 'tweets', 'twitter', 'lime', 'bilstm', 'economia'],
  },
  {
    slug: 'cifar10',
    title: 'CIFAR-10',
    cat: { es: 'Visión por computador', en: 'Computer vision' },
    year: '',
    emoji: '🖼️',
    bg: 'linear-gradient(160deg,#4c1d95,#2e1065)',
    kind: 'data',
    tagline: { es: 'MLPs frente a CNNs', en: 'MLPs versus CNNs' },
    summary: {
      es: 'Comparativa de MLPs y CNNs en Keras para clasificar imágenes de CIFAR-10, con estudio de hiperparámetros.',
      en: 'A comparison of MLPs and CNNs in Keras for classifying CIFAR-10 images, with a hyperparameter study.',
    },
    problem: {
      es: 'Entender con experimentos por qué una red convolucional supera a un perceptrón multicapa en imágenes, y qué hiperparámetros importan de verdad.',
      en: 'Understanding through experiments why a convolutional network beats a multilayer perceptron on images, and which hyperparameters really matter.',
    },
    built: {
      es: [
        '<b>MLPs</b> con estudio de hiperparámetros: capas, neuronas, activaciones y épocas.',
        '<b>CNNs</b> con experimentos de MaxPooling y optimización de la arquitectura.',
        'Un <b>dataset propio</b> para comprobar si los modelos generalizan fuera de CIFAR-10, con curvas de entrenamiento y matrices de confusión.',
      ],
      en: [
        '<b>MLPs</b> with a hyperparameter study: layers, neurons, activations and epochs.',
        '<b>CNNs</b> with MaxPooling experiments and architecture optimisation.',
        'A <b>custom dataset</b> to check whether the models generalise beyond CIFAR-10, with training curves and confusion matrices.',
      ],
    },
    tags: ['Keras', 'CNN', 'MLP'],
    repo: GH + 'Computer-vision-and-learning',
    keywords: ['cifar', 'vision', 'mlp', 'imagenes', 'images'],
  },
  {
    slug: 'astar',
    title: 'A* Pathfinding',
    cat: { es: 'IA clásica', en: 'Classic AI' },
    year: '',
    emoji: '🧭',
    bg: 'linear-gradient(160deg,#064e3b,#065f46)',
    kind: 'real',
    tagline: { es: 'Búsqueda heurística sobre terrenos', en: 'Heuristic search over terrain' },
    summary: {
      es: 'A* y A*ε con tres heurísticas sobre mapas con distintos terrenos, comparando coste y calorías. La demo ejecuta el algoritmo de verdad.',
      en: 'A* and A*ε with three heuristics on maps with different terrain, comparing cost and calories. The demo runs the actual algorithm.',
    },
    problem: {
      es: 'Encontrar el camino más barato en un mapa donde cada tipo de terreno cuesta distinto, y ver cuánto se ahorra en nodos explorados según la heurística.',
      en: 'Finding the cheapest path on a map where each terrain type has a different cost, and seeing how many explored nodes each heuristic saves.',
    },
    built: {
      es: [
        '<b>A*</b> clásico y <b>A*ε</b>, que entre los nodos casi tan buenos como el mejor (lista focal) expande el que pisa terreno con menos calorías.',
        'Rejilla con hierba (2 cal), agua (4 cal), roca (6 cal) y muros; moverse en recto cuesta 1 y en diagonal 1,5.',
        'Tres heurísticas: <b>Manhattan, euclídea y octil</b>. En la demo eliges inicio, fin, algoritmo y heurística.',
      ],
      en: [
        'Classic <b>A*</b> and <b>A*ε</b>, which, among the nodes almost as good as the best one (focal list), expands the one on the terrain with the fewest calories.',
        'Grid with grass (2 cal), water (4 cal), rock (6 cal) and walls; straight moves cost 1 and diagonal moves 1.5.',
        'Three heuristics: <b>Manhattan, Euclidean and octile</b>. In the demo you pick start, goal, algorithm and heuristic.',
      ],
    },
    tags: ['Python', 'Pygame', 'Heuristics'],
    repo: GH + 'A-Pathfinding',
    keywords: ['a*', 'astar', 'pathfinding', 'heuristic', 'heuristica', 'busqueda'],
  },
];

export const FEATURED = PROJECTS.filter((p) => p.featured);
export const MORE = PROJECTS.filter((p) => !p.featured);
