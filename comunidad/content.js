/* Fuente de textos revisable. Esta versión es local: no realiza compras ni reservas. */
window.ENTRENANDOG_CONFIG = Object.freeze({ reviewMode: false, skoolUrl: "https://www.skool.com/entrenandog-6185/about" });
window.ENTRENANDOG_CONTENT = {
  brand: "entrenandog", program: "Lectura Canina Aplicada",
  review: "Versión de trabajo · Diseño y contenido para revisar",
  skip: "Saltar al contenido", menu: "Abrir menú", close: "Cerrar",
  nav: [{ label: "Mis cursos", target: "cursos" }, { label: "Mi enfoque", target: "enfoque" }, { label: "La comunidad", target: "comunidad" }],
  cta: "Quiero entrar a tus cursos", ctaHint: "Cursos + comunidad + 3 bonos incluidos",
  hero: {
    kicker: "Para tutores de perros con problemas de conducta.",
    title: "Cómo comprender lo que tu perro comunica", accent: "y saber cómo guiarlo para disfrutar más de la vida juntos.",
    description: "Más allá de la obediencia: te entrego las herramientas para que aprendas a conocer mejor a tu perro, comprender cómo reacciona y qué necesita, para que sepas cómo actuar ante situaciones complejas en los paseos y la convivencia en el día a día.",
    videoLabel: "Aquí irá el video de presentación",
    videoHint: "Mi enfoque y lo que aprenderás en mis cursos",
    videoDescription: "Espacio reservado para el video de presentación de Camila. El video todavía no está disponible."
  },
  tutor: {
    kicker: "¿Por qué este curso?",
    title: "Tu perro percibe, interpreta y siente.",
    accent: "¿Qué pistas te da cuando reacciona?",
    intro: "Cada perro es distinto. Su genética y lo que ha vivido influyen en lo que le interesa, lo que le incomoda y cómo reacciona. En mis cursos te enseño a leer sus señales según la situación para entender qué puede necesitar y decidir cuándo intervenir.",
    scenes: [
      {
        illustration: {
          src: "assets/skool/tarjeta-paseo-correa-suelta.png", width: 1536, height: 1024,
          alt: "Un perro corre hacia otro arrastrando su correa mientras su tutora intenta alcanzarla."
        },
        title: "En el paseo, dudas cuándo dar espacio.",
        text: "Tira de la correa, ladra o se lanza al cruzarse con otro perro. O es otro perro el que se acerca al tuyo y no sabes si permitir el contacto o tomar distancia.",
        risk: "Un encuentro que escala puede acabar en una pelea, lesiones graves y un conflicto entre tutores."
      },
      {
        illustration: { src: "assets/skool/tarjeta-casa-remolino.png", alt: "", width: 1254, height: 1254 },
        title: "En casa, no entiendes qué ocurre.",
        text: "También puede ladrar, estar inquieto, romper cosas, ingerir objetos o no lograr descansar.",
        risk: "Además de los daños en casa, tragarse un objeto puede provocar lesiones y requerir atención veterinaria."
      },
      {
        illustration: {
          src: "assets/skool/tarjeta-visitas-pastor-aleman.png", width: 1536, height: 1024,
          alt: "Un hombre pide espacio para su pastor alemán cuando una mujer se acerca a saludarlo. Otro hombre observa desde la puerta."
        },
        title: "Con tu familia, amigos o visitas.",
        text: "Ladra cuando alguien entra, salta sobre las personas o se tensa si intentan acariciarlo. Te preocupa lo que pueda pasar al recibir gente o ir de visita.",
        risk: "Una interacción que escala puede terminar en una mordida y dejar herido a un familiar, una visita o un niño."
      }
    ]
  },
  inside: {
    title: "¿Qué aprenderás dentro de",
    accent: "Entrenandog?",
    photo: {
      image: "assets/skool/camila-kala-parque-limpia.png", width: 1141, height: 1378,
      alt: "Camila junto a Kala en un parque."
    },
    outcomes: [
      "Cómo leer sus señales y entenderlas en su contexto.",
      "Cómo entender qué puede estar sintiendo y qué necesita.",
      "Cómo reconocer qué influye en sus reacciones.",
      "Saber decidir cuándo intervenir, qué hacer y cómo hacerlo."
    ],
    audience: "Para perros de todas las edades y razas, incluidos los mestizos."
  },
  courseLearning: {
    kicker: "Dentro y fuera de casa",
    title: "¿Para qué me sirve",
    accent: "aprender estas herramientas?",
    intro: "Cada perro es distinto. Te enseño a conocer mejor al tuyo para anticiparte a situaciones difíciles y disfrutar más de la vida juntos.",
    action: "Reconocerás",
    photo: {
      image: "assets/skool/kala-cachorra.jpeg", width: 1200, height: 1600,
      alt: "Kala de cachorra, recostada sobre madera con la boca abierta."
    },
    items: [
      ["lo que comunica con su ", "postura, sus orejas, su boca y su cola", " en conjunto."],
      ["las señales que pueden aparecer ", "antes de que tu perro ladre o se lance", "."],
      ["cómo se relacionan su ", "descanso y su rutina", " con la forma en que reacciona."],
      ["cuándo ", "un encuentro entre perros empieza a ponerse tenso", "."],
      ["cuándo le cuesta ", "recuperar la calma", " después de una situación exigente."],
      ["cuándo puede ayudar ", "tomar distancia, cambiar de dirección o usar una barrera visual", "."],
      ["cómo ", "interpretar una señal", " según lo que está pasando alrededor de tu perro."],
      ["los pasos para practicar ", "el llamado y los cambios de dirección", " de forma gradual."]
    ]
  },
  courses: {
    kicker: "Observar, comprender y llevarlo a la práctica",
    title: "Tres cursos para construir esa base.",
    intro: "Una base para conocer mejor a tu perro y herramientas para aplicar ese aprendizaje dentro y fuera de casa.",
    summary: "Tres cursos grabados · Cerca de seis horas de contenido",
    detailsLabel: "Ver los temas de este curso",
    list: [
      { icon: "eye", tag: "Lenguaje y comunicación", title: "Interpretación del lenguaje canino", duration: "Aprox. 1 h 58 min", image: "assets/modelo-percepcion.svg", imageAlt: "Esquema educativo sobre la percepción del perro.",
        description: "Te enseño a mirar el cuerpo completo y el contexto para comprender mejor lo que tu perro comunica.",
        outcomes: ["Postura, mirada, orejas, boca y cola", "Señales de comodidad, tensión y conflicto", "Aproximaciones e interacciones entre perros"],
        detail: "Analizaremos el conjunto de señales, lo que ocurre antes y después y ejemplos comentados de interacciones. Una misma señal puede tener significados distintos según la situación." },
      { icon: "leaf", tag: "Emociones y bienestar", title: "Estrés, frustración y autocontrol", duration: "Aprox. 1 h 42 min", image: "assets/modelo-emocion.svg", imageAlt: "Esquema educativo sobre las emociones del perro.",
        description: "Aprenderás qué observar en su rutina y cómo considerar el descanso, el entorno y las actividades que realiza.",
        outcomes: ["Estrés, frustración y recuperación", "Rutinas y condiciones para aprender", "Olfato, lamido, masticación y actividades"],
        detail: "Veremos cómo se relacionan el estrés y las respuestas cotidianas, el papel del tutor y distintas actividades. Su elección y dificultad deben adaptarse al perro; algunas situaciones requieren orientación individual." },
      { icon: "route", tag: "Paseos y decisiones de manejo", title: "Reactividad canina", duration: "Aprox. 2 h 17 min", image: "assets/modelo-conducta.svg", imageAlt: "Esquema educativo sobre la conducta del perro.",
        description: "Te enseño a reconocer señales tempranas, preparar los paseos y conocer alternativas ante una situación difícil.",
        outcomes: ["Posibles factores y señales previas", "Distancias, trayectorias y barreras visuales", "Llamado y cambios de dirección graduales"],
        detail: "Relacionaremos lo que observas con el contexto, la salud y las experiencias. Conocerás herramientas prácticas, cómo observar la recuperación y cuándo un curso general necesita complementarse con ayuda individual." }
    ],
    map: {
      image: "assets/skool/mapa-cursos-v3.webp", width: 1536, height: 1024,
      alt: "Mapa conceptual que relaciona mis tres cursos con la observación del perro, sus necesidades y las decisiones de la vida cotidiana.",
      open: "Ampliar el mapa de aprendizajes", dialogTitle: "Mapa conceptual de los tres cursos"
    }
  },
  approach: {
    kicker: "Mi enfoque", title: "Tu perro no está roto. Su conducta merece ser comprendida.",
    intro: "Soy Camila López Bennett, médica veterinaria con formación en modificación de conducta y reactividad canina. Te enseño a relacionar lo que observas con su salud, sus emociones, sus experiencias, su aprendizaje y su entorno.",
    body: "Tú compartes con él la casa, los paseos y los cambios de cada día. Por eso mi trabajo también es enseñarte a ti: a reconocer sus señales, respetar sus límites y practicar herramientas que tengan sentido para su situación.",
    imageAlt: "Camila y Kala juntas en casa, en un momento de cercanía.",
    points: [
      { title: "Mirar al perro y su contexto", text: "Considerar sus necesidades y lo que puede estar influyendo, sin quedarnos solo con la conducta visible." },
      { title: "Entender para qué sirve cada herramienta", text: "Aprender habilidades y decisiones de manejo que puedas practicar de forma gradual y respetuosa." },
      { title: "Desarrollar autonomía con criterio", text: "Saber qué observar, cuándo adaptar una situación y cuándo pedir orientación individual." }
    ],
    credentialsTitle: "Mi formación",
    credentials: ["Médica veterinaria", "Educación canina con especialización en modificación de conducta · Filosofía Animal", "Curso de Reactividad Canina · Armonivet / Etoclinic"]
  },
  testimonials: {
    kicker: "De la clase al día a día",
    title: "Tres tutores que aplicaron",
    accent: "las herramientas y las guías",
    intro: "Con perros de distintas razas y edades, estos tutores llevaron a su rutina lo aprendido en los cursos y los ejercicios de las asesorías. En la comunidad resolvemos dudas para adaptar ese trabajo a cada caso.",
    previous: "Reseña anterior", next: "Reseña siguiente", select: "Ver reseña",
    open: "Ampliar el mensaje", zoomHint: "Selecciona el chat del centro para ampliarlo.", dialogTitle: "Mensaje original de un tutor",
    list: [
      { image: "assets/resenas/tutor-comprension-y-cafeteria.png", width: 998, height: 1258, alt: "Un tutor agradece que ahora entiende mejor a su perro y cuenta cómo comparten paseos y salidas a una cafetería." },
      { image: "assets/resenas/tutores-rex.png", width: 1204, height: 1370, alt: "Los tutores de Rex agradecen la clase y cuentan que van a practicar lo aprendido." },
      { image: "assets/resenas/cambios-aplicados.png", width: 1114, height: 1382, alt: "Un tutor cuenta que ha notado diferencias después de aplicar cambios y que envía videos a Camila." }
    ]
  },
  community: {
    kicker: "Aprendes a tu ritmo. Sigues aprendiendo en comunidad.", title: "Un espacio para llevarlo a tu día a día.",
    intro: "Además de mis cursos, encontrarás una comunidad para compartir experiencias, materiales de estudio y un encuentro en vivo cada semana.",
    tabsLabel: "Explorar lo que encontrarás en la comunidad",
    tabs: [
      { id: "aprender", label: "Mis cursos", icon: "book", title: "Vuelve a lo que necesitas entender.", text: "Revisa las grabaciones, repasa los conceptos y conecta los ejemplos con lo que observas en tu propio perro.", items: ["Lenguaje e interacciones", "Estrés y frustración", "Reactividad y manejo"] },
      { id: "compartir", label: "Comunidad", icon: "people", title: "Comparte con personas que también están aprendiendo.", text: "Un lugar para intercambiar experiencias y seguir construyendo tu comprensión de la convivencia con perros.", items: ["Interacción entre participantes", "Experiencias de la vida cotidiana", "Aprendizaje compartido"] },
      { id: "profundizar", label: "En vivo y materiales", icon: "calendar", title: "Dale continuidad a lo que aprendes.", text: "Participa en un encuentro semanal y utiliza los recursos de apoyo para volver a los temas con más calma.", items: ["Un encuentro en vivo cada semana", "PDF y presentaciones de apoyo", "Materiales y enlaces de estudio"] }
    ],
    footer: "Cursos, experiencias y recursos en un mismo lugar."
  },
  bonuses: {
    kicker: "Si entras a la comunidad hoy",
    title: "Tienes acceso inmediato a",
    accent: "3 bonos sin costo adicional,",
    titleEnd: "incluida una asesoría 1 a 1.",
    showcase: {
      image: "assets/skool/cursos-monitor-v9.webp", width: 1672, height: 941,
      alt: "Montaje con un monitor, un notebook con un mapa de lenguaje canino y una tablet con un mapa de rutina diaria. A la derecha hay cuatro guías de colores.",
      classes: [
        { image: "assets/skool/portada-lenguaje-canino.webp", width: 1500, height: 835, screenCapture: true, alt: "Interpretación del lenguaje canino. Comunicación, emociones e interacciones entre perros." },
        { image: "assets/skool/portada-estres-frustracion.webp", width: 1500, height: 840, alt: "Estrés, frustración y autocontrol en perros." },
        { image: "assets/skool/portada-reactividad-canina.webp", width: 1500, height: 844, alt: "Reactividad canina." },
        { image: "assets/skool/portada-cachorros.webp", width: 1500, height: 844, alt: "Cachorros. Cómo guiarlos durante la etapa más importante de su desarrollo." }
      ]
    },
    experience: {
      image: "assets/skool/banner-experiencia-v2.png", width: 2172, height: 724,
      alt: "Más de 100 tutores acompañados en Latinoamérica en clases y asesorías individuales."
    },
    label: "BONO", list: [
      {
        title: "Sesión de diagnóstico",
        text: "En una asesoría 1 a 1 revisamos la conducta de tu perro y las situaciones en que aparece. Te explico qué puede influir en sus reacciones y qué señales observar en el día a día."
      },
      {
        title: "Tu plan de acción",
        text: "Te daré una hoja de ruta que puedes aplicar de la mano con los cursos, la comunidad y las sesiones en vivo."
      },
      {
        title: "Curso de cachorros",
        text: "Te muestro cómo preparar la casa, organizar una rutina de juego y descanso, y acompañar a tu cachorro mientras conoce personas, perros y entornos nuevos."
      }
    ],
    note: "Si más adelante quieres apoyo directo para poner el plan en práctica y ajustar los pasos, puedes contratar mi acompañamiento individual por separado."
  },
  audienceFit: {
    title: "¿Me servirá para la raza o edad de mi perro?",
    intro: "Sí. Te enseño a observar a tu perro y adaptar lo que practicas a su etapa, su historia y sus necesidades.",
    cases: [
      { title: "Si es cachorro o está por llegar", text: "En mis clases para cachorros te muestro cómo preparar la casa y organizar una rutina que le dé oportunidades para explorar, jugar y descansar." },
      { title: "Si es adulto o mayor", text: "Empieza por sus señales y su rutina actual. En mis cursos vemos qué puede influir en sus reacciones y cómo ajustar las prácticas a lo que observas." },
      { title: "Si es mestizo o no conoces su historia", text: "Puedes partir por lo que ves hoy. Fíjate en cómo responde a las personas, a otros perros y a los ambientes que forman parte de su rutina." }
    ],
    example: {
      image: "assets/skool/clase-cachorro-preparar-casa.webp", width: 2530, height: 1232,
      alt: "Lámina de clase con Camila al costado. Muestra cómo preparar la casa antes de recibir un cachorro.",
      title: "Preparar la casa desde el primer día",
      text: "En esta clase te muestro cómo preparar el espacio y qué alternativas ofrecerle a tu cachorro para masticar mientras aprende la rutina de su nueva casa."
    }
  },
  faq: {
    kicker: "Antes de entrar", title: "Quizá también te estás preguntando…",
    list: [
      { question: "¿Me sirve si mi perro no tiene una dificultad concreta?", answer: "Sí. Aprender a observar sus señales, considerar sus necesidades y revisar las interacciones también tiene valor cuando quieres conocerlo mejor y cuidar la convivencia cotidiana." },
      { question: "¿Qué diferencia hay entre la llamada inicial y los bonos?", answer: "En la llamada inicial que ofrezco desde mi perfil te escucho y te explico cómo trabajo. Al entrar a Skool tienes una asesoría individual conmigo. A partir de esa asesoría, recibes el diagnóstico contextual y la hoja de ruta para trabajar con mis cursos." },
      { question: "¿Puedo pedir acompañamiento individual después de la asesoría?", answer: "Sí. Si quieres que trabajemos juntos en la aplicación del plan y revisemos los avances, puedes contratar mi acompañamiento individual por separado. El proceso suele plantearse para unos tres meses, según tu caso y lo que acordemos." },
      { question: "¿En cuánto tiempo notaré cambios?", answer: "Depende del perro, de la situación y de lo que necesite trabajarse. Mi objetivo es que aprendas a observar, practicar y revisar lo que ocurre. No todos los perros avanzan igual ni un plazo concreto garantiza un resultado." },
      { question: "¿Y si mi caso necesita más ayuda?", answer: "Aprender también implica reconocer cuándo necesitas apoyo. Los cursos y la comunidad no sustituyen una atención individual completa. Si hace falta profundizar o mantener un seguimiento, podremos valorar qué tipo de ayuda corresponde." }
    ]
  },
  offer: {
    kicker: "Lectura Canina Aplicada", title: "Más comprensión. Más herramientas para la vida juntos.",
    text: "Entra a mis cursos y mi comunidad para empezar a construir una base que puedas llevar a tu convivencia de cada día.",
    list: ["Los tres cursos grabados", "Comunidad interactiva", "Un encuentro en vivo cada semana", "Materiales de estudio", "Los tres bonos personalizados"],
    cardTitle: "Empieza por aprender a observarlo.",
    hint: "Inscripción y acceso a través de Skool.",
    imageAlt: "Kala durante un paseo por un sendero rodeado de árboles."
  },
  footer: { name: "Camila López Bennett", profession: "Médica veterinaria · Conducta y convivencia canina", note: "Una vida compartida se construye en lo cotidiano.", back: "Volver al inicio" },
  previewDialog: { title: "Esta es una vista previa local", text: "La inscripción y el pago se conectarán con Skool en la etapa de producción. En esta maqueta puedes revisar el contenido, los cursos y los bonos; no se realizan compras ni reservas.", action: "Seguir revisando la landing" }
};
