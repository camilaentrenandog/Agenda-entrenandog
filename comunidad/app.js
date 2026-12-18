(() => {
  "use strict";
  const c = window.ENTRENANDOG_CONTENT;
  const config = window.ENTRENANDOG_CONFIG;
  const e = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const paths = {
    check: '<path d="m5 12 4 4L19 6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    dogs: '<path d="m3 9 2-5 4 3 2 6v7H5v-5L2 12Zm18 0-2-5-4 3-2 6v7h6v-5l3-3Z"/><path d="M7 11h.01M17 11h.01M9 17h6"/>',
    route: '<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h8a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h8"/>',
    leaf: '<path d="M20 3C9 1 3 7 4 14s10 10 14 1c2-4 2-8 2-12Z"/><path d="M4 21c1-6 5-10 11-13"/>',
    book: '<path d="M12 5C8 2 4 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-2-10 1Zm0 0v16"/>',
    people: '<circle cx="9" cy="7" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M17 4a3 3 0 0 1 0 6M19 14a5 5 0 0 1 3 5v2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2m-8 3h2"/>',
    talk: '<path d="M21 11a8 8 0 0 1-8 8H6l-5 3 2-6a8 8 0 0 1-1-4 9 9 0 0 1 19-1Z"/><path d="M7 11h.01M12 11h.01M17 11h.01"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M8 10h4m-2-2v4"/>',
    map: '<path d="m3 5 6-3 6 3 6-3v17l-6 3-6-3-6 3V5Zm6-3v17m6-14v17"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    previous: '<path d="m15 5-7 7 7 7"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    play: '<path d="m9 5 11 7-11 7V5Z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>'
  };
  const icon = (name, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.check}</svg>`;
  const ticks = items => `<ul class="ticks">${items.map(item => `<li>${icon("check")}<span>${e(item)}</span></li>`).join("")}</ul>`;
  const learningList = (items, cls = "") => `<ul class="course-learning-list ${cls}" role="list">
    ${items.map(([start, highlight, end, action = c.courseLearning.action]) => `<li>${icon("check")}<span><strong class="course-learning-action">${e(action)}</strong> ${e(start)}<mark>${e(highlight)}</mark>${e(end)}</span></li>`).join("")}
  </ul>`;
  const learningItems = c.courseLearning.items;
  const ctaLabel = `<span class="button-main">${e(c.cta)}</span>${c.ctaSub ? `<span class="button-sub">${e(c.ctaSub)}</span>` : ""}`;
  const jump = (className = "button") => c.method
    ? `<button class="${className} button-cta" type="button" data-enroll>${ctaLabel}</button>`
    : `<a class="${className} button-cta" href="#oferta">${ctaLabel}</a>`;
  const ctaNote = () => c.ctaNote
    ? `<div class="cta-note"><p>${e(c.ctaNote.text)}</p>${c.ctaNote.price ? `<p class="cta-price">${e(c.ctaNote.price.label)} <strong>${e(c.ctaNote.price.amount)}</strong> <s>${e(c.ctaNote.price.was)}</s> — ${e(c.ctaNote.price.deadline)}</p>` : ""}<p>${e(c.ctaNote.availabilityLabel)} <strong>${e(c.ctaNote.availability)}</strong></p></div>`
    : "";
  const kicker = text => `<p class="eyebrow">${e(text)}</p>`;
  const headingHighlight = text => `<span class="heading-highlight">${e(text)}</span>`;
  const methodParagraph = paragraph => Array.isArray(paragraph)
    ? `<p>${e(paragraph[0])}<mark>${e(paragraph[1])}</mark>${e(paragraph[2])}</p>`
    : `<p>${e(paragraph)}</p>`;
  const doodles = {
    percibe: '<path d="M8.2 3.6c-2.1 0-3.3 2.2-3.3 5.3 0 3.4 1.1 7.4 3.1 9.4 1.9 1.9 4 1 4-2.1 0-3.2-1.7-12.6-3.8-12.6Z"/><path d="M15.6 7.2c1.6 1.6 1.6 6 0 7.6M18.8 4.8c2.7 2.7 2.7 11 0 13.6"/>',
    interpreta: '<path d="M4.6 4.8h14.8v9.6h-9.1l-4.3 3.6-.2-3.6h-1.2Z"/><path d="M10.2 8.4a1.8 1.8 0 1 1 2.2 1.9v1.1"/><path d="M12.3 13.2h.01"/>',
    siente: '<path d="M12 19.8S4.8 15.3 4.8 10.4A3.9 3.9 0 0 1 12 8.1a3.9 3.9 0 0 1 7.2 2.3c0 4.9-7.2 9.4-7.2 9.4Z"/>',
    reacciona: '<path d="M13.2 2.4 5.6 13.2h5.2l-1 8.4 7.6-11h-5.2Z"/>',
    influye: '<path d="M6 11.4a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm4.2-2.6a2 2 0 1 0 0-4.1 2 2 0 0 0 0 4.1Zm4.6 0a2 2 0 1 0 0-4.1 2 2 0 0 0 0 4.1Zm4.2 2.6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M12.5 12c-3 0-5.4 2.4-5.4 4.7 0 1.8 1.4 2.9 3 2.4a8.4 8.4 0 0 1 4.8 0c1.6.5 3-.6 3-2.4 0-2.3-2.4-4.7-5.4-4.7Z"/>'
  };
  const doodle = (name, cls = "") => `<svg class="sketch-doodle ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${doodles[name] || doodles.influye}</svg>`;
  const sketchFrame = () => '<svg class="sketch-frame" aria-hidden="true" focusable="false"><rect/></svg>';
  const sketchDefs = '<svg class="sketch-defs" aria-hidden="true" focusable="false" width="0" height="0"><filter id="kala-sketch" x="-8%" y="-10%" width="116%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
  const sketchArrow = (cls = "") => `<svg class="method-arrow ${cls}" viewBox="0 0 20 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2c-.8 7 .6 13 0 20"/><path d="m5 17 5 7 5-7"/></svg>`;
  const methodDiagram = diagram => `<figure class="method-diagram">
      ${sketchDefs}
      <p class="method-diagram-title">${e(diagram.title)}</p>
      <div class="method-profile">
        ${sketchFrame()}
        <p class="method-profile-title">${doodle("influye")}${e(diagram.profile.title)}</p>
        <ul role="list">${diagram.profile.list.map(item => `<li>${e(item)}</li>`).join("")}</ul>
      </div>
      <p class="method-diagram-kicker">${e(diagram.kicker)}</p>
      <ol class="method-route" role="list">
        ${diagram.steps.map((step, index) => `<li>
          <div class="method-card method-card-${index + 1}">
            ${sketchFrame()}
            <span class="method-card-number" aria-hidden="true">${e(step.number)}</span>
            <span class="method-card-text">
              <strong>${e(step.title)}</strong>
              <span class="method-card-hint">${e(step.hint)}</span>
              <span class="method-card-course">${e(step.course)}</span>
            </span>
            ${doodle(step.doodle)}
          </div>
          ${sketchArrow()}
        </li>`).join("")}
      </ol>
      <p class="method-note">${e(diagram.note)}</p>
      <figcaption class="sr-only">${e(diagram.description)}</figcaption>
    </figure>`;
  const graphicButton = (key, item) => `<button class="graphic-trigger" type="button" data-graphic="${e(key)}" aria-label="${e(item.open)}"><img src="${e(item.image)}" width="${item.width}" height="${item.height}" alt="${e(item.alt)}" loading="lazy"><span class="graphic-enlarge">${e(item.open)}${icon("search")}</span></button>`;
  document.getElementById("app").innerHTML = `
    <a class="skip-link" href="#contenido">${e(c.skip)}</a>
    ${config.reviewMode ? `<div class="review-bar">${e(c.review)}</div>` : ""}
    <header class="site-header" id="inicio"><div class="container header-inner">
      <a class="wordmark" href="#inicio" aria-label="${e(c.brand)}">${e(c.brand)}</a>
      <button class="menu-toggle" type="button" aria-label="${e(c.menu)}" aria-expanded="false" aria-controls="main-nav">${icon("menu")}</button>
      <nav id="main-nav" aria-label="${e(c.program)}">${c.nav.map(item => `<a href="#${e(item.target)}">${e(item.label)}</a>`).join("")}</nav>
    </div></header>
    <main id="contenido">
      <section class="hero section-dark" aria-labelledby="hero-title">
        <div class="hero-backdrop" aria-hidden="true"><img src="assets/camila-kala/kala-bosque.jpeg" width="1200" height="1600" alt=""><img src="assets/camila-kala-retrato.jpeg" width="1280" height="1600" alt=""><img src="assets/camila-kala/camila-kala-abrazo.jpeg" width="720" height="1280" alt=""></div>
        <div class="container hero-content">
          <div class="hero-heading">${kicker(c.hero.kicker)}<h1 id="hero-title">${e(c.hero.title)} <span>${e(c.hero.accent)}</span></h1><p class="hero-description">${e(c.hero.description)}</p></div>
          ${c.hero.video
            ? `<div class="hero-video">
                <button class="video-facade" type="button" data-video="${e(c.hero.video.id)}" aria-label="${e(c.hero.video.play)}">
                  <img class="video-poster" src="${e(c.hero.video.poster || `https://i.ytimg.com/vi/${c.hero.video.id}/maxresdefault.jpg`)}" width="1280" height="720" alt="" loading="lazy" decoding="async" onerror="this.remove()">
                  <span class="video-play">${icon("play")}</span>
                </button>
              </div>`
            : `<div class="hero-video" role="img" aria-label="${e(c.hero.videoDescription)}"><div class="video-placeholder"><span class="video-play">${icon("play")}</span><p>${e(c.hero.videoLabel)}</p><span>${e(c.hero.videoHint)}</span></div><div class="video-baseline" aria-hidden="true"><span></span></div></div>`}
          <div class="hero-cta">${jump()}<p class="cta-hint">${e(c.ctaHint)}</p>${ctaNote()}</div>
        </div>
      </section>
      <section class="section-light section tutor-reasons" id="vida-contigo" aria-labelledby="tutor-title"><div class="container">
        <div class="tutor-heading">
          ${kicker(c.tutor.kicker)}
          <h2 id="tutor-title">${e(c.tutor.title)} <span class="tutor-title-accent">${e(c.tutor.accent)}</span></h2>
          <p>${e(c.tutor.intro)}</p>
        </div>
        <ul class="tutor-scenes">
          ${c.tutor.scenes.map(scene => `<li>
            <div class="tutor-scene-heading">
              <h3>${e(scene.title)}</h3>
              <img class="tutor-scene-illustration" src="${e(scene.illustration.src)}" width="${scene.illustration.width}" height="${scene.illustration.height}" alt="${e(scene.illustration.alt)}" loading="lazy" decoding="async">
            </div>
            <p>${e(scene.text)}</p>
            <p class="tutor-scene-risk">${e(scene.risk)}</p>
          </li>`).join("")}
        </ul>
      </div></section>
      <section class="section-light section inside" id="aprendizajes" aria-labelledby="inside-title"><div class="container">
        <div class="section-heading centered"><h2 id="inside-title">${e(c.inside.title)} <span>${e(c.inside.accent)}</span></h2></div>
        <div class="inside-learning">
          <figure class="inside-photo">
            <img src="${e(c.inside.photo.image)}" width="${c.inside.photo.width}" height="${c.inside.photo.height}" alt="${e(c.inside.photo.alt)}" loading="lazy">
          </figure>
          <ul class="learning-outcomes">
            ${c.inside.outcomes.map(outcome => {
              const [lead, rest] = Array.isArray(outcome) ? outcome : [outcome, ""];
              return `<li><span class="outcome-check">${icon("check")}</span><p><strong>${e(lead)}</strong>${e(rest)}</p></li>`;
            }).join("")}
          </ul>
        </div>
        <div class="inside-cta">
          ${jump("button button-large")}
          ${ctaNote()}
        </div>
      </div></section>
      <section class="section-dark section course-learning" id="sabras" aria-labelledby="course-learning-title">
        <div class="container">
          <div class="section-heading centered">
            ${kicker(c.courseLearning.kicker)}
            <h2 id="course-learning-title">${e(c.courseLearning.title)} <span class="course-learning-title-accent">${e(c.courseLearning.accent)}</span></h2>
            <p>${e(c.courseLearning.intro)}</p>
          </div>
          <div class="course-learning-grid">
            ${learningList(learningItems.slice(0, 3))}
            <figure class="course-learning-photo">
              <img src="${e(c.courseLearning.photo.image)}" width="${c.courseLearning.photo.width}" height="${c.courseLearning.photo.height}" alt="${e(c.courseLearning.photo.alt)}" loading="lazy" decoding="async">
            </figure>
            ${learningList(learningItems.slice(3))}
          </div>
          <div class="section-cta">${jump("button button-large")}${ctaNote()}</div>
        </div>
      </section>
      <section class="section-light section bonuses" id="bonos" aria-labelledby="bonuses-title"><div class="container">
        <header class="bonus-heading">
          ${kicker(c.bonuses.kicker)}
          <h2 id="bonuses-title">${e(c.bonuses.title)}
            ${headingHighlight(c.bonuses.accent)}
            ${e(c.bonuses.titleEnd)}
          </h2>
        </header>
        <figure class="bonus-showcase">
          <img src="${e(c.bonuses.showcase.image)}" width="${c.bonuses.showcase.width}" height="${c.bonuses.showcase.height}" alt="${e(c.bonuses.showcase.alt)}" loading="lazy" decoding="async">
          <div class="bonus-monitor">
            <ul class="bonus-monitor-classes" role="list">
              ${c.bonuses.showcase.classes.map(lesson => `<li${lesson.screenCapture ? ' class="bonus-screen-capture"' : ""}>
                <img src="${e(lesson.image)}" width="${lesson.width}" height="${lesson.height}" alt="${e(lesson.alt)}" loading="lazy" decoding="async">
              </li>`).join("")}
            </ul>
          </div>
        </figure>
        <img class="bonus-experience" src="${e(c.bonuses.experience.image)}" width="${c.bonuses.experience.width}" height="${c.bonuses.experience.height}" alt="${e(c.bonuses.experience.alt)}" loading="lazy" decoding="async">
        <div class="bonus-list">
          ${c.bonuses.list.map((bonus, i) => `<article class="bonus-card">
            <header class="bonus-card-heading">
              <span class="bonus-label">${e(c.bonuses.label)} ${i + 1}</span>
              <h3>${e(bonus.title)}</h3>
            </header>
            <div class="bonus-card-body">
              <p>${e(bonus.text)}</p>
            </div>
          </article>`).join("")}
        </div>
        <p class="bonus-note">${e(c.bonuses.note)}</p>
        <div class="section-cta">${jump("button button-large")}${ctaNote()}</div>
      </div></section>
      <section class="section-light section testimonials" id="experiencias" aria-labelledby="testimonials-title"><div class="container">
        <div class="section-heading centered">
          ${kicker(c.testimonials.kicker)}
          <h2 id="testimonials-title">${e(c.testimonials.title)} ${headingHighlight(c.testimonials.accent)}</h2>
          <p>${e(c.testimonials.intro)}</p>
        </div>
        <div class="testimonial-carousel" role="group" aria-roledescription="carrusel" aria-labelledby="testimonials-title">
          <div class="testimonial-stage">
            ${c.testimonials.list.map((item, i) => `<button class="testimonial-image" data-testimonial="${i}" type="button">
              <img src="${e(item.image)}" width="${item.width}" height="${item.height}" alt="" loading="lazy" decoding="async">
            </button>`).join("")}
          </div>
          <div class="testimonial-controls">
            <button class="testimonial-arrow" type="button" data-review-step="-1" aria-label="${e(c.testimonials.previous)}">${icon("previous")}</button>
            <div class="testimonial-dots">
              ${c.testimonials.list.map((_, i) => `<button class="testimonial-dot" type="button" data-review-index="${i}" aria-label="${e(c.testimonials.select)} ${i + 1}"></button>`).join("")}
            </div>
            <button class="testimonial-arrow" type="button" data-review-step="1" aria-label="${e(c.testimonials.next)}">${icon("next")}</button>
          </div>
          <p class="sr-only" role="status" data-review-status></p>
          <p class="testimonial-hint">${e(c.testimonials.zoomHint)}</p>
        </div>
      </div></section>
      ${c.method ? `
      <section class="section-light section method" id="como-funciona" aria-labelledby="method-title">
        <div class="container">
          <header class="section-heading centered">
            <h2 id="method-title">${e(c.method.title)} ${headingHighlight(c.method.accent)}</h2>
          </header>
          <div class="method-grid">
            <div class="method-copy">
              ${c.method.paragraphs
                ? c.method.paragraphs.map(methodParagraph).join("")
                : `<p>${e(c.method.intro)}</p>
                   <ol>${c.method.steps.map(step => `<li><h3>${e(step.title)}</h3><p>${e(step.text)}</p></li>`).join("")}</ol>
                   <p>${e(c.method.support)}</p>`}
            </div>
            ${c.method.diagram
              ? methodDiagram(c.method.diagram)
              : `<figure class="method-map"><img src="${e(c.courses.map.image)}" width="${c.courses.map.width}" height="${c.courses.map.height}" alt="${e(c.courses.map.alt)}" loading="lazy" decoding="async"></figure>`}
          </div>
        </div>
      </section>` : `
      <section class="section-light section" id="enfoque" aria-labelledby="approach-title"><div class="container approach-grid">
        <div class="approach-photo"><img src="assets/camila-kala/camila-kala-abrazo.jpeg" width="720" height="1280" alt="${e(c.approach.imageAlt)}" loading="lazy"></div>
        <div class="approach-copy">${kicker(c.approach.kicker)}<h2 id="approach-title">${e(c.approach.title)}</h2><p>${e(c.approach.intro)}</p><p>${e(c.approach.body)}</p><div class="approach-points">${c.approach.points.map(point => `<div>${icon("check")}<div><h3>${e(point.title)}</h3><p>${e(point.text)}</p></div></div>`).join("")}</div><div class="credentials"><h3>${e(c.approach.credentialsTitle)}</h3><ul>${c.approach.credentials.map(item => `<li>${e(item)}</li>`).join("")}</ul></div></div>
      </div></section>
      <section class="section-warm section" id="comunidad" aria-labelledby="community-title"><div class="container community-grid">
        <div class="community-copy">${kicker(c.community.kicker)}<h2 id="community-title">${e(c.community.title)}</h2><p>${e(c.community.intro)}</p><p class="community-signature">${e(c.community.footer)}</p></div>
        <div class="community-browser"><div class="community-brand"><span class="wordmark">${e(c.brand)}</span><span>${e(c.program)}</span></div><div class="tabs" role="tablist" aria-label="${e(c.community.tabsLabel)}">${c.community.tabs.map((tab,i) => `<button type="button" role="tab" id="tab-${tab.id}" aria-selected="${i===0}" aria-controls="panel-${tab.id}" tabindex="${i===0 ? 0 : -1}">${e(tab.label)}</button>`).join("")}</div>${c.community.tabs.map((tab,i) => `<div class="tab-panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}" tabindex="0"${i===0 ? "" : " hidden"}><div class="panel-icon">${icon(tab.icon)}</div><h3>${e(tab.title)}</h3><p>${e(tab.text)}</p>${ticks(tab.items)}</div>`).join("")}</div>
      </div></section>
      <section class="section-dark section" id="cursos" aria-labelledby="courses-title"><div class="container">
        <div class="section-heading centered">${kicker(c.courses.kicker)}<h2 id="courses-title">${e(c.courses.title)}</h2><p>${e(c.courses.intro)}</p><span class="section-note">${e(c.courses.summary)}</span></div>
        <div class="course-grid">${c.courses.list.map((course,i) => `<article class="course-card"><div class="course-visual"><span class="course-number" aria-hidden="true">${i+1}</span><span class="course-tag">${e(course.tag)}</span></div><div class="course-body"><span class="duration">${e(course.duration)}</span><h3>${e(course.title)}</h3><p>${e(course.description)}</p>${ticks(course.outcomes)}<details class="course-details"><summary>${e(c.courses.detailsLabel)}${icon("plus")}</summary><p>${e(course.detail)}</p></details></div></article>`).join("")}</div>
        <figure class="course-map">${graphicButton("mapa",c.courses.map)}</figure>
      </div></section>
      <section class="section-light section audience-fit" id="raza-y-edad" aria-labelledby="audience-fit-title"><div class="container">
        <div class="section-heading centered">
          <h2 id="audience-fit-title">${e(c.audienceFit.title)}</h2>
          <p>${e(c.audienceFit.intro)}</p>
        </div>
        <div class="audience-fit-grid">
          <div class="audience-fit-cases">
            ${c.audienceFit.cases.map(item => `<div><h3>${e(item.title)}</h3><p>${e(item.text)}</p></div>`).join("")}
          </div>
          <figure class="audience-fit-example">
            <img src="${e(c.audienceFit.example.image)}" width="${c.audienceFit.example.width}" height="${c.audienceFit.example.height}" alt="${e(c.audienceFit.example.alt)}" loading="lazy" decoding="async">
            <figcaption><strong>${e(c.audienceFit.example.title)}</strong><p>${e(c.audienceFit.example.text)}</p></figcaption>
          </figure>
        </div>
        <div class="section-cta">${jump("button button-large")}${ctaNote()}</div>
      </div></section>
      <section class="section-light section" id="preguntas" aria-labelledby="faq-title"><div class="container faq-grid"><div>${kicker(c.faq.kicker)}<h2 id="faq-title">${e(c.faq.title)}</h2></div><div class="faq-list">${c.faq.list.map(item => `<details><summary>${e(item.question)}${icon("plus")}</summary><p>${e(item.answer)}</p></details>`).join("")}</div></div></section>
      <section class="section-dark section offer" id="oferta" aria-labelledby="offer-title"><div class="container offer-grid"><div class="offer-copy">${kicker(c.offer.kicker)}<h2 id="offer-title">${e(c.offer.title)}</h2><p>${e(c.offer.text)}</p><img src="assets/camila-kala/kala-bosque.jpeg" width="1200" height="1600" alt="${e(c.offer.imageAlt)}" loading="lazy"></div><div class="offer-card"><h3>${e(c.offer.cardTitle)}</h3>${ticks(c.offer.list)}<button class="button button-cta" type="button" data-enroll>${ctaLabel}</button><p class="cta-hint">${e(c.offer.hint)}</p></div></div></section>`}
      ${c.help ? `
      <section class="section-light section help" id="como-me-ayuda" aria-labelledby="help-title">
        <div class="container">
          <header class="section-heading centered">
            ${kicker(c.help.kicker)}
            <h2 id="help-title">${e(c.help.title)} ${headingHighlight(c.help.accent)}</h2>
          </header>
          <div class="help-grid">
            <ul class="help-list" role="list">
              ${c.help.items.map(item => `<li>
                <span class="help-mark" aria-hidden="true">?</span>
                <div>
                  <p class="help-question">${e(item.question)}</p>
                  <p class="help-answer"><mark>${e(item.answer)}</mark></p>
                </div>
              </li>`).join("")}
            </ul>
            <figure class="help-photo">
              <img src="${e(c.help.photo.image)}" width="${c.help.photo.width}" height="${c.help.photo.height}" alt="${e(c.help.photo.alt)}" loading="lazy" decoding="async">
            </figure>
          </div>
          <div class="section-cta">${jump("button button-large")}${ctaNote()}</div>
        </div>
      </section>` : ""}
    </main>
    ${c.legal ? `<footer class="legal-footer">
      <div class="container">
        <p class="legal-signature">${e(c.legal.signature)}</p>
        <p class="legal-profession">${e(c.legal.profession)}</p>
        <p class="legal-text"><strong>${e(c.legal.headline)}</strong> ${e(c.legal.text)}</p>
        <p class="legal-copyright">${e(c.legal.copyright)}</p>
      </div>
    </footer>` : ""}
    ${c.method ? "" : `<footer class="site-footer"><div class="container"><div><a class="wordmark" href="#inicio">${e(c.brand)}</a><p>${e(c.footer.name)}<br>${e(c.footer.profession)}</p></div><div><p>${e(c.footer.note)}</p><a href="#inicio">${e(c.footer.back)}</a></div></div></footer>`}
    <dialog id="preview-dialog" class="preview-dialog" aria-labelledby="preview-title"><button class="dialog-close" type="button" data-close aria-label="${e(c.close)}">${icon("close")}</button><h2 id="preview-title">${e(c.previewDialog.title)}</h2><p>${e(c.previewDialog.text)}</p><button type="button" class="button" data-close>${e(c.previewDialog.action)}</button></dialog>
    <dialog id="image-dialog" class="image-dialog" aria-labelledby="image-title"><h2 class="sr-only" id="image-title">${e(c.testimonials.dialogTitle)}</h2><button class="dialog-close" type="button" data-close aria-label="${e(c.close)}">${icon("close")}</button><img alt=""></dialog>`;

  // El iframe de YouTube se carga solo al hacer clic: el hero no paga su peso al abrir.
  document.querySelectorAll("[data-video]").forEach(facade => facade.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(facade.dataset.video)}?autoplay=1&rel=0`;
    frame.title = facade.getAttribute("aria-label");
    frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    frame.loading = "lazy";
    facade.replaceWith(frame);
  }));

  const menu = document.querySelector(".menu-toggle");
  const nav = document.getElementById("main-nav");
  const closeMenu = () => { menu.setAttribute("aria-expanded","false"); nav.classList.remove("is-open"); };
  menu.addEventListener("click", () => { const open = menu.getAttribute("aria-expanded") !== "true"; menu.setAttribute("aria-expanded",String(open)); nav.classList.toggle("is-open",open); });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click",closeMenu));
  document.addEventListener("keydown",event => { if (event.key === "Escape") closeMenu(); });

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const activateTab = target => tabs.forEach(tab => { const active = tab === target; tab.setAttribute("aria-selected",String(active)); tab.tabIndex = active ? 0 : -1; document.getElementById(tab.getAttribute("aria-controls")).hidden = !active; });
  tabs.forEach((tab,index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", event => {
      let next;
      if (event.key === "ArrowRight") next = (index+1)%tabs.length;
      if (event.key === "ArrowLeft") next = (index-1+tabs.length)%tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length-1;
      if (next !== undefined) { event.preventDefault(); activateTab(tabs[next]); tabs[next].focus(); }
    });
  });
  document.querySelectorAll("dialog").forEach(dialog => {
    dialog.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => dialog.close()));
    dialog.addEventListener("click",event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  });
  // Pixel de Meta. Si no esta cargado (maqueta local sin pixel), no hace nada.
  let ultimoEvento = { clave: "", en: 0 };
  const track = (nombre, params) => {
    if (typeof window.fbq !== "function") return;
    const clave = `${nombre}|${params.cta_location || ""}`;
    const ahora = Date.now();
    if (clave === ultimoEvento.clave && ahora - ultimoEvento.en < 1000) return; // doble clic
    ultimoEvento = { clave, en: ahora };
    const id = typeof window.ENTRENANDOG_EVENT_ID === "function" ? window.ENTRENANDOG_EVENT_ID(nombre.toLowerCase()) : "";
    if (id) window.fbq("track", nombre, params, { eventID: id });
    else window.fbq("track", nombre, params);
  };
  // De donde salio el clic: el id de la seccion, o su primera clase si no tiene.
  const ctaLocation = elemento => {
    const seccion = elemento && elemento.closest ? elemento.closest("section") : null;
    return seccion ? (seccion.id || seccion.classList[0] || "sin-seccion") : "sin-seccion";
  };
  const ctaText = elemento => {
    const principal = elemento && elemento.querySelector ? elemento.querySelector(".button-main") : null;
    return String((principal || elemento || {}).textContent || "").replace(/\s+/g, " ").trim().slice(0, 100);
  };
  const enroll = event => {
    const boton = event && event.currentTarget;
    if (!config.reviewMode && config.skoolUrl) {
      const target = new URL(config.skoolUrl);
      if (target.protocol === "https:" && (target.hostname === "skool.com" || target.hostname.endsWith(".skool.com"))) {
        track("ViewContent", {
          content_name: "Metodo Kala - cursos y comunidad",
          content_category: "skool",
          cta_location: ctaLocation(boton),
          cta_text: ctaText(boton)
        });
        window.open(target.href, "_blank", "noopener,noreferrer");
        return;
      }
    }
    document.getElementById("preview-dialog").showModal();
  };
  document.querySelectorAll("[data-enroll]").forEach(button => button.addEventListener("click", enroll));
  const openImage = (item, title, wide = false) => {
    const dialog = document.getElementById("image-dialog");
    dialog.classList.toggle("image-dialog-wide",wide);
    dialog.querySelector("#image-title").textContent = title;
    dialog.querySelector("img").src = item.image;
    dialog.querySelector("img").alt = item.alt;
    dialog.showModal();
  };
  const reviews = document.querySelector(".testimonial-carousel");
  const stage = reviews.querySelector(".testimonial-stage");
  const reviewCards = [...stage.querySelectorAll("[data-testimonial]")];
  const reviewDots = [...reviews.querySelectorAll("[data-review-index]")];
  const reviewStatus = reviews.querySelector("[data-review-status]");
  const reviewPositions = ["center", "next", "previous"];
  let activeReview = 0;
  const showReview = index => {
    activeReview = (index + reviewCards.length) % reviewCards.length;
    reviewCards.forEach((card, i) => {
      const offset = (i - activeReview + reviewCards.length) % reviewCards.length;
      const active = offset === 0;
      const action = active ? c.testimonials.open : `${c.testimonials.select} ${i + 1}`;
      card.dataset.position = reviewPositions[offset];
      card.tabIndex = active ? 0 : -1;
      card.setAttribute("aria-label", `${action}. ${c.testimonials.list[i].alt}`);
      reviewDots[i].setAttribute("aria-current", String(active));
    });
    reviewStatus.textContent = `Reseña ${activeReview + 1} de ${reviewCards.length}`;
  };
  showReview(0);
  reviewCards.forEach((card,i) => card.addEventListener("click", () => {
    if (i === activeReview) openImage(c.testimonials.list[i], c.testimonials.dialogTitle);
    else showReview(i);
  }));
  reviewDots.forEach((dot,i) => dot.addEventListener("click", () => showReview(i)));
  reviews.querySelectorAll("[data-review-step]").forEach(arrow => {
    arrow.addEventListener("click", () => showReview(activeReview + Number(arrow.dataset.reviewStep)));
  });
  reviews.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showReview(activeReview + (event.key === "ArrowLeft" ? -1 : 1));
    if (reviewCards.includes(event.target)) reviewCards[activeReview].focus();
  });
  let swipeStart;
  stage.addEventListener("touchstart", event => {
    swipeStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener("touchend", event => {
    const start = swipeStart;
    swipeStart = null;
    if (!start || event.touches.length) return;
    const end = event.changedTouches[0];
    const distance = end.clientX - start.clientX;
    if (Math.abs(distance) < 40 || Math.abs(distance) <= Math.abs(end.clientY - start.clientY)) return;
    event.preventDefault();
    showReview(activeReview + (distance < 0 ? 1 : -1));
  });
  stage.addEventListener("touchcancel", () => { swipeStart = null; });
  const graphics = { mapa: c.courses.map };
  document.querySelectorAll("[data-graphic]").forEach(button => button.addEventListener("click", () => {
    const item = graphics[button.dataset.graphic];
    if (item) openImage(item,item.dialogTitle,true);
  }));
})();
