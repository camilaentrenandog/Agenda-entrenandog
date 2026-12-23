(() => {
  "use strict";

  const original = window.ENTRENANDOG_CONTENT;

  window.ENTRENANDOG_CONTENT = {
    ...original,
    review: "Versión 2 · Diseño y contenido para revisar",
    cta: "Acceder a la comunidad",
    ctaSub: "Pruébala gratis por 7 días. Si no es para ti, cancela cuando quieras.",
    ctaNote: {
      text: "El Método Kala funciona para perros de todas las razas y edades.",
      availabilityLabel: "Disponibilidad:",
      availability: "Inmediata"
    },
    nav: [
      { label: "Mis cursos", target: "aprendizajes" },
      { label: "Los bonos", target: "bonos" },
      { label: "Mi enfoque", target: "como-funciona" }
    ],
    hero: {
      ...original.hero,
      kicker: "Para tutores de perros con problemas de conducta",
      title: "Cómo comprender mejor a tu perro y saber qué necesita,",
      accent: "para guiarlo sin gritos, tirones ni castigos.",
      description: "Con el Método Kala te enseño a conocer mejor a tu perro, comprender lo que comunica y entender qué necesita y qué lo motiva. Así podrás acompañarlo y tomar mejores decisiones en la convivencia cotidiana.",
      video: {
        id: "OReEOKaVgOM",
        play: "Reproducir el video de presentación"
      }
    },
    tutor: {
      ...original.tutor,
      scenes: original.tutor.scenes.map((scene, i) => i === 1
        ? { ...scene, risk: "Además de los daños en casa, tragarse un objeto puede terminar en una cirugía de urgencia." }
        : scene),
      title: "Comprender a tu perro cambia",
      accent: "cómo abordas el problema.",
      intro: "Cada perro reacciona según lo que ha vivido, lo que lo motiva y sus tendencias instintivas. En mis cursos y en la comunidad te enseño a relacionar esos factores con lo que observas en tu perro y a elegir qué practicar con él para que, poco a poco, pueda responder de una manera distinta."
    },
    inside: {
      ...original.inside,
      outcomes: [
        ["Cómo comprender lo que comunica tu perro", " y qué emociones o motivaciones pueden estar detrás de sus señales."],
        ["Cómo manejar su estrés", " para que pueda pensar mejor y tomar mejores decisiones."],
        ["Cómo identificar cuándo necesita ayuda", " y cómo acompañarlo de la mejor manera posible."],
        ["Cómo identificar cuándo tu perro está incómodo", " en una interacción, y cómo guiarlo."]
      ]
    },
    courseLearning: {
      ...original.courseLearning,
      accent: "tener estas herramientas?",
      intro: "Aprenderás a conocer mejor a tu perro: qué comunica, qué necesita y qué lo motiva. También podrás comprender sus emociones y decidir cómo acompañarlo.",
      items: [
        ["lo que los perros comunican a través de su ", "lenguaje corporal", "."],
        ["las señales que pueden aparecer ", "antes de que tu perro reaccione", "."],
        ["cuándo ", "un encuentro entre perros comienza a ser incómodo", "."],
        ["cuánto le cuesta ", "recuperarse después de una situación estresante", "."],
        ["qué herramientas puedes usar para ", "gestionar mejor distintas situaciones", " durante el paseo.", "Aprenderás"],
        ["cómo interpretar ", "las señales corporales", " según lo que está pasando en el entorno."]
      ]
    },
    courses: {
      ...original.courses,
      list: [
        {
          ...original.courses.list[0],
          description: "Aprende a observar el cuerpo completo y el contexto para comprender qué comunica tu perro, qué lo motiva y cómo participa en sus interacciones.",
          outcomes: [
            "Postura, mirada, orejas, boca y cola en conjunto",
            "Motivaciones posibles: explorar, perseguir, jugar o buscar cercanía",
            "Cómo puede participar en un grupo y en qué situaciones"
          ],
          detail: "Observaremos las señales en contexto y consideraremos qué puede motivar una conducta. En los grupos, también veremos si tiende a alertar, proteger o cooperar y cuándo aparece ese patrón."
        },
        {
          ...original.courses.list[1],
          description: "Considera el descanso, las experiencias del día y la frustración para comprender por qué las respuestas de tu perro pueden variar.",
          outcomes: [
            "Estrés, frustración y recuperación",
            "Descanso, experiencias del día y condiciones para aprender",
            "Actividades ajustadas a las necesidades de cada perro"
          ],
          detail: "Veremos cómo se relacionan el estrés y las respuestas cotidianas, el papel del tutor y distintas actividades. Su elección y dificultad deben adaptarse al perro; algunas situaciones requieren orientación individual."
        },
        {
          ...original.courses.list[2],
          description: "Aprende a leer la interacción entre perros, decidir si conviene dar espacio y observar cómo responden.",
          outcomes: [
            "Posibles factores y señales previas",
            "Distancias, trayectorias y barreras visuales",
            "Cuándo intervenir y cómo observar la respuesta"
          ],
          detail: "Relacionaremos lo que observas con el contexto, la salud y las experiencias. Conocerás herramientas prácticas, cómo observar la recuperación y cuándo un curso general necesita complementarse con ayuda individual."
        }
      ]
    },
    ctaHint: "Cursos + comunidad + 2 bonos incluidos",
    bonuses: {
      ...original.bonuses,
      accent: "2 bonos sin costo adicional,",
      list: [
        original.bonuses.list[0],
        {
          ...original.bonuses.list[1],
          text: "Te daré indicaciones personalizadas para que puedas mejorar la rutina y la convivencia con tu perro, con el apoyo de los cursos, la comunidad y las sesiones en vivo."
        }
      ]
    },
    testimonials: {
      ...original.testimonials,
      title: "Aprende con",
      accent: "el apoyo de los cursos"
    },
    help: {
      kicker: "Lo que de verdad te pasa",
      title: "¿Cómo me va a ayudar",
      accent: "el Método Kala?",
      photo: {
        image: "assets/camila-kala/camila-kala-playa.jpeg", width: 960, height: 1280,
        alt: "Camila en cuclillas frente a Kala sobre las rocas de la orilla, en contraluz bajo un cielo de nubes."
      },
      items: [
        { question: "¿Quieres que el paseo deje de ser un campo de batalla cada vez que aparece otro perro?", answer: "Eso lo vemos en el curso de reactividad canina." },
        { question: "¿Quieres entender qué te está diciendo tu perro y qué necesita, en vez de adivinar?", answer: "Eso lo vemos en el curso de lenguaje canino." },
        { question: "¿Tu perro rompe cosas, se traga lo que encuentra o no logra descansar?", answer: "Eso lo vemos en el curso de estrés y frustración." },
        { question: "¿Te cansaste de probar consejos sueltos y quieres un plan para tu caso?", answer: "Eso lo armamos en tu asesoría 1 a 1." },
        { question: "¿Te queda siempre la duda de si lo estás haciendo bien?", answer: "Eso lo resolvemos en los encuentros en vivo." },
        { question: "¿Estás cansado de que todo el mundo opine sobre cómo educas a tu perro?", answer: "Llegaste al lugar correcto." }
      ]
    },
    legal: {
      signature: "Camila López Bennett",
      profession: "Médica veterinaria · Conducta y convivencia canina",
      headline: "Aviso legal. LOS RESULTADOS DE LOS CURSOS POR SÍ SOLOS NO ESTÁN GARANTIZADOS.",
      text: "En Entrenandog te enseño las herramientas para que puedas comprender a tu perro, resolvemos dudas con la comunidad y vemos algunos casos en conjunto en nuestro foro. Cada perro es distinto —su genética, su historia, su salud y su entorno influyen en cómo responde—, así que los resultados varían y no puedo garantizarte los mismos que obtuvo otra persona. Por eso las herramientas se aplican de forma gradual y adaptadas a tu perro, y el diagnóstico y el plan de tu caso los trabajamos juntos en el acompañamiento individual, que se contrata aparte.",
      copyright: "© 2026 Entrenandog · Todos los derechos reservados"
    },
    method: {
      title: "¿Cómo funciona el",
      accent: "Método Kala?",
      intro: "Partimos por una situación concreta que quieras trabajar con tu perro. En mis cursos te enseño a mirarla en tres pasos para saber qué puedes ajustar y cómo practicarlo.",
      // Un párrafo es un texto, o [inicio, resaltado, fin] para marcarlo (mismo patrón que courseLearning.items).
      paragraphs: [
        ["Si has probado distintas maneras de mejorar el comportamiento de tu perro, pero sientes que tiene que existir ", "una forma más respetuosa, efectiva y consciente de hacerlo", ", tienes razón."],
        ["Entrenandog nace como una manera diferente de abordar la educación canina, donde buscamos ", "comprender al perro en lugar de simplemente controlar su comportamiento", "."],
        "A diferencia de corregir constantemente, repetir ejercicios de obediencia o aplicar técnicas generalizadas sin obtener los resultados que esperabas…",
        ["Mi metodología parte de comprender ", "cómo tu perro percibe el mundo, qué emociones experimenta, cuáles son sus motivaciones y qué necesidades tiene", " como individuo."],
        "Este enfoque te permitirá entender por qué tu perro se comporta de determinada manera y adquirir las herramientas necesarias para ayudarlo.",
        "Hacemos las cosas de manera diferente a lo que tradicionalmente se nos ha enseñado sobre educación canina.",
        "Trabajamos la conducta, pero no nos enfocamos únicamente en lo que vemos, sino en aquello que la origina.",
        "Enseñamos habilidades, pero no buscamos perros que obedezcan constantemente, sino perros capaces de desenvolverse y gestionar distintas situaciones de su vida cotidiana.",
        "Buscamos mejorar la convivencia, pero sin dejar de lado la individualidad y el bienestar del perro.",
        ["Porque el objetivo no es tener un perro perfectamente obediente, sino ", "un perro emocionalmente equilibrado y un tutor capaz de comprenderlo", ", acompañarlo y responder a sus necesidades."]
      ],
      steps: [
        { title: "Observa sus señales.", text: "Mira qué comunica con el cuerpo y qué ocurre a su alrededor antes, durante y después de la reacción." },
        { title: "Comprende qué influye.", text: "Relaciona lo que ves con sus motivaciones, sus experiencias y lo que puede necesitar en ese momento." },
        { title: "Decide qué ajustar y ponlo en práctica.", text: "Elige qué cambiar en el entorno, en la rutina o qué practicar con él. Observa cómo responde y usa lo que ves para decidir el siguiente paso." }
      ],
      support: "Puedes llevar tus dudas a la comunidad y revisarlas conmigo en los encuentros en vivo.",
      diagram: {
        title: "Qué pasa antes de una reacción",
        description: "Cada perro llega con lo suyo —su raza y sus tendencias, lo que lo motiva y lo que ya vivió— y eso atraviesa toda la secuencia. Lo que ocurre ante un estímulo: primero lo percibe como agradable, indiferente o desagradable; después lo evalúa con todo lo que trae consigo; aparece una emoción con su motivación; y recién entonces reacciona. El tutor solo ve la reacción. El curso de lenguaje canino explica la percepción y la evaluación, el de estrés y frustración explica la emoción, y el de reactividad canina explica la respuesta.",
        profile: {
          title: "Quién es tu perro",
          list: ["Su raza y sus tendencias", "Lo que lo motiva", "Lo que ya vivió"]
        },
        kicker: "Y entonces aparece un estímulo…",
        steps: [
          { number: "1", title: "Percibe", hint: "Le resulta agradable, indiferente o desagradable.", course: "Lenguaje canino", doodle: "percibe" },
          { number: "2", title: "Interpreta", hint: "Lo evalúa con todo lo que trae consigo.", course: "Lenguaje canino", doodle: "interpreta" },
          { number: "3", title: "Emoción", hint: "Lo que siente, y lo que eso lo mueve a hacer.", course: "Estrés y frustración", doodle: "siente" },
          { number: "4", title: "Reacción", hint: "Una respuesta intensa. Lo único que tú ves.", course: "Reactividad canina", doodle: "reacciona" }
        ],
        note: "Dos perros no reaccionan igual ante lo mismo."
      }
    }
  };
})();
