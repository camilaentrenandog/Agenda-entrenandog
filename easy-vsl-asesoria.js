(() => {
  const form = document.querySelector('#evaluation-form');
  if (!form) return;

  const steps = [...form.querySelectorAll('[data-form-step]')];
  const next = document.querySelector('#next-step');
  const previous = document.querySelector('#previous-step');
  const counter = document.querySelector('#step-counter');
  const label = document.querySelector('#step-label');
  const error = document.querySelector('#form-error');
  const phone = document.querySelector('#tutor-phone');
  const calendly = 'https://calendly.com/camilalopezbennett/30min';
  let current = 0;

  function clearError() {
    error.hidden = true;
    error.textContent = '';
    form.querySelectorAll('[aria-invalid]').forEach(field => {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-errormessage');
    });
  }

  function showStep(index, focus = true) {
    current = Math.max(0, Math.min(index, steps.length - 1));
    clearError();
    form.hidden = false;
    steps.forEach((step, position) => {
      step.hidden = position !== current;
      step.disabled = position !== current;
    });
    counter.textContent = `Paso ${current + 1} de ${steps.length}`;
    label.textContent = steps[current].dataset.stepLabel;
    previous.hidden = current === 0;
    previous.disabled = current === 0;
    next.disabled = false;
    next.innerHTML = current === steps.length - 1
      ? 'Enviar y elegir horario <span aria-hidden="true">→</span>'
      : 'Siguiente <span aria-hidden="true">→</span>';
    if (focus) steps[current].querySelector('.step-title').focus({ preventScroll: true });
  }

  function validateStep() {
    clearError();
    const controls = [...steps[current].querySelectorAll('input, textarea')];
    controls.forEach(field => {
      field.setCustomValidity('');
      if (field.required && !['radio', 'checkbox'].includes(field.type) && !field.value.trim()) {
        field.setCustomValidity('Completa este campo para continuar.');
      }
    });
    if (steps[current].contains(phone) && phone.value.trim()) {
      const digits = phone.value.replace(/\D/g, '');
      if (!/^[+\d\s().-]+$/.test(phone.value) || digits.length < 7 || digits.length > 15) {
        phone.setCustomValidity('Escribe un teléfono válido, incluyendo el código de país.');
      }
    }
    const invalid = controls.find(field => !field.checkValidity());
    if (!invalid) return true;
    let message = invalid.validationMessage;
    if (invalid.type === 'radio') message = 'Selecciona la opción que mejor describe tu situación.';
    else if (invalid.validity.typeMismatch) message = 'Revisa el formato de tu correo electrónico.';
    else if (invalid.validity.valueMissing) message = 'Completa este campo para continuar.';
    error.textContent = message;
    error.hidden = false;
    invalid.setAttribute('aria-invalid', 'true');
    invalid.setAttribute('aria-errormessage', 'form-error');
    invalid.focus();
    return false;
  }

  // Antes vivía en contacto@casascad.com; ahora en cursos.entrenandog@gmail.com.
  const CRM = 'https://script.google.com/macros/s/AKfycbwi3vx0pI7359ygvN1M6Eu9ItIA_Dsi6mbUScy42HDQqw3kbWzsB4wD9F_yYjpnU4CF/exec';
  const abierto = Date.now();
  // Se guardan afuera de enviar() para que, cuando Calendly confirme el
  // agendamiento, el listener de abajo sepa quién fue y qué respondió.
  let datosEnviados = null;

  function recolectarDatos() {
    // FormData ignora los campos deshabilitados, y acá todos los pasos menos el
    // actual lo están: hay que recorrer los campos a mano o se envía solo el último paso.
    const datos = {};
    form.querySelectorAll('input[name], textarea[name], select[name]').forEach(campo => {
      if (campo.type === 'checkbox' || campo.type === 'radio') {
        if (campo.checked) datos[campo.name] = campo.value || 'on';
      } else {
        datos[campo.name] = campo.value;
      }
    });
    datos.ms = Date.now() - abierto;
    datos.origen = 'landing-agenda';
    return datos;
  }

  async function enviar(datos) {
    // Se envía como texto plano a propósito: evita el preflight CORS que
    // Apps Script no responde.
    const respuesta = await fetch(CRM, { method: 'POST', body: JSON.stringify(datos) });
    const cuerpo = await respuesta.json();
    if (!cuerpo.ok) throw new Error(cuerpo.error || 'No se pudo guardar');
  }

  // Cliente potencial: se dispara solo cuando Calendly confirma que la
  // persona eligió hora de verdad, no cuando solo abre el widget.
  function avisarClientePotencial() {
    if (!window.fbq || !datosEnviados) return;
    fbq('track', 'Lead', {
      landing: 'landing-agenda',
      busco_ayuda_antes: datosEnviados.ayuda_previa || '',
      contexto: datosEnviados.contexto || '',
      comportamiento: datosEnviados.comportamiento || '',
      compromiso: datosEnviados.compromiso || ''
    }, { eventID: window.ENTRENANDOG_EVENT_ID('lead-agenda') });
  }

  window.addEventListener('message', event => {
    if (event.origin !== 'https://calendly.com') return;
    if (event.data && event.data.event === 'calendly.event_scheduled') avisarClientePotencial();
  });

  async function advance() {
    if (!validateStep()) return;
    if (current < steps.length - 1) {
      showStep(current + 1);
      return;
    }
    next.disabled = true;
    next.textContent = 'Enviando…';
    try {
      const datos = recolectarDatos();
      await enviar(datos);
      datosEnviados = datos;
      next.textContent = 'Enviado';
      // Se abre embebido (no se sale de entrenandog.cl): así se puede
      // escuchar el mensaje de Calendly cuando confirme la hora. Si el
      // widget no alcanzó a cargar, se cae al redirect de siempre.
      if (window.Calendly) window.Calendly.initPopupWidget({ url: calendly });
      else window.location.assign(calendly);
    } catch (fallo) {
      error.textContent = fallo.message && fallo.message !== 'Failed to fetch'
        ? fallo.message
        : 'No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo otra vez.';
      error.hidden = false;
      next.innerHTML = 'Reintentar <span aria-hidden="true">→</span>';
      console.error(fallo);
    } finally {
      next.disabled = false;
    }
  }

  next.addEventListener('click', advance);
  previous.addEventListener('click', () => showStep(current - 1));
  form.addEventListener('submit', event => { event.preventDefault(); advance(); });
  form.addEventListener('input', event => {
    if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
    clearError();
  });
  form.addEventListener('change', clearError);
  showStep(0, false);
})();

// El reproductor de YouTube se carga solo al hacer clic: el hero no paga su peso al abrir.
document.querySelectorAll('[data-video]').forEach(portada => portada.addEventListener('click', () => {
  const marco = document.createElement('iframe');
  marco.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(portada.dataset.video)}?autoplay=1&rel=0`;
  marco.title = portada.getAttribute('aria-label');
  marco.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  marco.allowFullscreen = true;
  portada.replaceWith(marco);
}));
