/** Shared webinar behavior. This module has no DOM or network dependencies. */
export const REGISTRATION_OPTIONS = Object.freeze([
  Object.freeze({ value: 'concern_with_help', label: 'Tiene algo que me preocupa y ya busqué ayuda antes.' }),
  Object.freeze({ value: 'concern_no_help', label: 'Tiene algo que me preocupa, pero todavía no busco ayuda.' }),
  Object.freeze({ value: 'learning', label: 'Quiero aprender a entenderlo mejor, no tengo un problema puntual.' }),
  Object.freeze({ value: 'no_dog', label: 'Todavía no tengo perro.' }),
]);

const CONTEXT_VALUES = new Set(REGISTRATION_OPTIONS.map(option => option.value));
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
const SHORT_HOSTS = new Set(['youtu.be', 'www.youtu.be']);
const EMBED_HOSTS = new Set(['youtube-nocookie.com', 'www.youtube-nocookie.com']);
const text = value => typeof value === 'string' ? value.trim() : '';
const phone = value => text(value).replace(/[ ().-]/g, '');

function normalizedRegistration(input = {}) {
  return {
    nombre: text(input?.nombre),
    telefono: phone(input?.telefono),
    email: text(input?.email).toLowerCase(),
    etapa_perro: text(input?.etapa_perro),
    website: text(input?.website),
  };
}

/** Errors contains only invalid field names, each with a Spanish message. */
export function validateRegistration(input = {}) {
  const normalized = normalizedRegistration(input);
  const errors = {};
  if (!normalized.nombre || normalized.nombre.length > 100 || /[\u0000-\u001f\u007f]/.test(normalized.nombre)) {
    errors.nombre = 'Escribe tu nombre, con un máximo de 100 caracteres.';
  }
  const rawPhone = text(input?.telefono);
  if (!/^\+?[0-9 ().-]+$/.test(rawPhone) || !/^\+?[0-9]{7,15}$/.test(normalized.telefono)) {
    errors.telefono = 'Escribe un WhatsApp válido de 7 a 15 dígitos, incluido el código de país.';
  }
  if (normalized.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized.email)) {
    errors.email = 'Escribe un correo electrónico válido.';
  }
  if (!CONTEXT_VALUES.has(normalized.etapa_perro)) {
    errors.etapa_perro = 'Selecciona la opción que describe tu situación.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function isQualifiedContext(value) {
  return value === 'concern_with_help' || value === 'concern_no_help';
}

function clockMilliseconds(now) {
  const milliseconds = Number(now());
  if (!Number.isFinite(milliseconds) || !Number.isFinite(new Date(milliseconds).getTime())) {
    throw new TypeError('El reloj debe devolver una fecha válida en milisegundos.');
  }
  return Math.trunc(milliseconds);
}

/** A session belongs to one form instance; build does not submit or validate it. */
export function createSubmissionSession({ activityId, now = Date.now, uuid } = {}) {
  const activity = text(activityId);
  if (!activity) throw new TypeError('activityId es obligatorio.');
  if (typeof now !== 'function') throw new TypeError('now debe ser una función.');
  if (uuid !== undefined && typeof uuid !== 'function') throw new TypeError('uuid debe ser una función.');
  const openedAt = clockMilliseconds(now);
  const usedIds = new Set();
  let sequence = 0;
  let lastFingerprint;
  let submissionId;
  let submittedAt;
  let lastTimestamp = -Infinity;

  function nextId(currentTime) {
    let candidate;
    try {
      candidate = uuid ? uuid() : globalThis.crypto?.randomUUID?.();
    } catch {
      // Secure-context UUIDs are optional; the fallback is only an event identity.
    }
    if (typeof candidate !== 'string' || !candidate.trim() || usedIds.has(candidate)) {
      do {
        sequence += 1;
        candidate = `webinar-${currentTime.toString(36)}-${sequence.toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
      } while (usedIds.has(candidate));
    }
    usedIds.add(candidate);
    return candidate;
  }

  return {
    build(input = {}) {
      const currentTime = clockMilliseconds(now);
      const registration = normalizedRegistration(input);
      const fingerprint = JSON.stringify(registration);
      if (fingerprint !== lastFingerprint) {
        lastFingerprint = fingerprint;
        submissionId = nextId(currentTime);
        lastTimestamp = Math.max(currentTime, lastTimestamp + 1);
        submittedAt = new Date(lastTimestamp).toISOString();
      }
      return {
        form_type: 'webinar',
        activity_id: activity,
        ...registration,
        submission_id: submissionId,
        submitted_at: submittedAt,
        ms: Math.max(0, currentTime - openedAt),
      };
    },
  };
}

function instant(value, name) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
    throw new TypeError(`${name} debe incluir fecha, hora y zona horaria ISO.`);
  }
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds)) throw new TypeError(`${name} no es una fecha válida.`);
  return milliseconds;
}

export function getCountdown(startIso, now = Date.now()) {
  const start = instant(startIso, 'startIso');
  const current = Number(now);
  if (!Number.isFinite(current)) throw new TypeError('now debe contener milisegundos válidos.');
  const remaining = start - current;
  let secondsLeft = Math.max(0, Math.ceil(remaining / 1000));
  const days = Math.floor(secondsLeft / 86400);
  secondsLeft %= 86400;
  const hours = Math.floor(secondsLeft / 3600);
  secondsLeft %= 3600;
  const minutes = Math.floor(secondsLeft / 60);
  return { days, hours, minutes, seconds: secondsLeft % 60, expired: remaining <= 0 };
}

function calendarText(value) {
  return String(value).replace(/\r\n?/g, '\n').replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

function utcCalendarDate(milliseconds) {
  const date = new Date(milliseconds);
  if (!Number.isFinite(date.getTime()) || date.getUTCFullYear() < 1000 || date.getUTCFullYear() > 9999) {
    throw new TypeError('La fecha no se puede representar en el calendario.');
  }
  return date.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z';
}

// RFC 5545 limits physical content lines to 75 UTF-8 octets, including indentation.
function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  const lines = [];
  let current = '';
  let length = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (length + size > 75) {
      lines.push(current);
      current = ' ';
      length = 1;
    }
    current += character;
    length += size;
  }
  lines.push(current);
  return lines.join('\r\n');
}

/** A deterministic, UTC event calendar. UID identifies the event, never a registrant. */
export function calendarIcs({ title, startIso, durationMinutes = 90, description = '', url = '', location = '', uid } = {}) {
  const start = instant(startIso, 'startIso');
  if (!text(title)) throw new TypeError('El calendario necesita un título.');
  if (typeof durationMinutes !== 'number' || !Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    throw new TypeError('durationMinutes debe ser un número positivo.');
  }
  const startDate = utcCalendarDate(start);
  const endDate = utcCalendarDate(start + durationMinutes * 60000);
  const eventUid = uid === undefined ? `webinar-${startDate}@entrenandog.cl` : text(uid);
  if (!eventUid || /[\u0000-\u001f\u007f]/.test(eventUid)) throw new TypeError('UID del evento no válido.');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Entrenandog//Webinar//ES',
    'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${calendarText(eventUid)}`,
    // Fixed to the event instant so repeated downloads do not create new revisions.
    `DTSTAMP:${startDate}`, `DTSTART:${startDate}`, `DTEND:${endDate}`,
    `SUMMARY:${calendarText(title)}`, `DESCRIPTION:${calendarText(description)}`,
  ];
  if (location) lines.push(`LOCATION:${calendarText(location)}`);
  if (url) {
    if (typeof url !== 'string' || /[\u0000-\u0020\u007f]/.test(url)) throw new TypeError('URL del evento no válida.');
    let eventUrl;
    try { eventUrl = new URL(url); } catch { throw new TypeError('URL del evento no válida.'); }
    if (!['http:', 'https:'].includes(eventUrl.protocol) || eventUrl.username || eventUrl.password) {
      throw new TypeError('URL del evento no válida.');
    }
    lines.push(`URL:${eventUrl.href}`);
  }
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return lines.map(foldCalendarLine).join('\r\n') + '\r\n';
}

/** Only a generated Google Meet conference URL; never a guessed or arbitrary URL. */
export function googleMeetUrl(value) {
  return typeof value === 'string' && /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(value)
    ? value : null;
}

/** Validate a Calendar template returned by the registration server. */
export function googleCalendarTemplateUrl(value) {
  if (typeof value !== 'string' || /[\s\u0000-\u001f\u007f]/.test(value)) return null;
  if (value.match(/^https:\/\/([^/?#]*)/i)?.[1]?.includes('@')) return null;
  let parsed;
  try { parsed = new URL(value); } catch { return null; }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'calendar.google.com' || parsed.port ||
      parsed.username || parsed.password || parsed.pathname !== '/calendar/render' || parsed.hash ||
      parsed.searchParams.getAll('action').length !== 1 || parsed.searchParams.get('action') !== 'TEMPLATE') return null;
  const allowed = new Set(['action', 'text', 'dates', 'details', 'location', 'ctz']);
  for (const key of parsed.searchParams.keys()) {
    if (!allowed.has(key) || parsed.searchParams.getAll(key).length !== 1) return null;
  }
  if (!/^\d{8}T\d{6}Z\/\d{8}T\d{6}Z$/.test(parsed.searchParams.get('dates') || '')) return null;
  return parsed.href;
}

/** Opens a Calendar draft. The visitor still chooses whether to save it. */
export function googleCalendarUrl({ title, startIso, durationMinutes = 90, description = '', meetingUrl = '', url = '' } = {}) {
  const start = instant(startIso, 'startIso');
  if (!text(title) || typeof durationMinutes !== 'number' || !Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    throw new TypeError('El calendario necesita título y duración válidos.');
  }
  const meet = meetingUrl ? googleMeetUrl(meetingUrl) : null;
  if (meetingUrl && !meet) throw new TypeError('El enlace de Google Meet no es válido.');
  if (url) {
    let parsed;
    try { parsed = new URL(url); } catch { throw new TypeError('La página de la clase no es válida.'); }
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || /[\u0000-\u0020\u007f]/.test(url)) {
      throw new TypeError('La página de la clase no es válida.');
    }
  }
  const link = new URL('https://calendar.google.com/calendar/render');
  link.searchParams.set('action', 'TEMPLATE');
  link.searchParams.set('text', title.trim());
  link.searchParams.set('dates', `${utcCalendarDate(start)}/${utcCalendarDate(start + durationMinutes * 60000)}`);
  link.searchParams.set('details', [description, meet ? `Google Meet: ${meet}` : '', url].filter(Boolean).join('\n\n'));
  link.searchParams.set('location', meet || 'Google Meet');
  return link.href;
}

export function youtubeEmbedUrl(urlOrId) {
  if (typeof urlOrId !== 'string') return null;
  const value = urlOrId.trim();
  if (!value || /[\u0000-\u0020\u007f]/.test(value)) return null;
  if (VIDEO_ID.test(value)) return `https://www.youtube-nocookie.com/embed/${value}`;
  const authority = value.match(/^https?:\/\/([^/?#]*)/i)?.[1];
  if (!authority || authority.includes('@')) return null;
  let parsed;
  try { parsed = new URL(value); } catch { return null; }
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.port) return null;
  let id;
  if (SHORT_HOSTS.has(parsed.hostname)) {
    id = parsed.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
  } else if (YOUTUBE_HOSTS.has(parsed.hostname)) {
    if (parsed.pathname === '/watch') {
      const values = parsed.searchParams.getAll('v');
      if (values.length === 1) id = values[0];
    } else {
      id = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
    }
  } else if (EMBED_HOSTS.has(parsed.hostname)) {
    id = parsed.pathname.match(/^\/embed\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
  }
  return typeof id === 'string' && VIDEO_ID.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}
