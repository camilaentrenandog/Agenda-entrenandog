import { youtubeEmbedUrl, googleMeetUrl, googleCalendarTemplateUrl } from './core.mjs';

export function whatsappChatUrl(value) {
  if (typeof value !== 'string' || /[\s\u0000-\u001f\u007f]/.test(value)) return null;
  if (value.match(/^https:\/\/([^/?#]*)/i)?.[1]?.includes('@')) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:' || url.hostname !== 'wa.me' || url.port || url.username || url.password || url.hash ||
      !/^\/[1-9][0-9]{6,14}\/?$/.test(url.pathname)) return null;
  for (const key of url.searchParams.keys()) if (key !== 'text') return null;
  if (url.searchParams.getAll('text').length > 1 || (url.searchParams.get('text') || '').length > 1000) return null;
  return url.href;
}

export function whatsappGroupUrl(value) {
  if (typeof value !== 'string' || /[\s\u0000-\u001f\u007f]/.test(value)) return null;
  if (value.match(/^https:\/\/([^/?#]*)/i)?.[1]?.includes('@')) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:' || url.hostname !== 'chat.whatsapp.com' || url.port ||
      url.username || url.password || !/^\/[A-Za-z0-9_-]{10,100}\/?$/.test(url.pathname)) return null;
  return url.href;
}

export function publicationIssues(config) {
  const issues = [];
  if (!youtubeEmbedUrl(config.registrationVideo)) issues.push('video de registro');
  if (!youtubeEmbedUrl(config.confirmationVideo)) issues.push('video de confirmación');
  if (!whatsappChatUrl(config.whatsappUrl)) issues.push('chat de WhatsApp');
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(config.crmUrl || '')) issues.push('formulario');
  return issues;
}

/** An HTTP 200 alone is not proof that Apps Script saved the registration. */
export async function saveRegistration(payload, {
  endpoint, fetchImpl = globalThis.fetch, timeoutMs = 25000,
} = {}) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint || '')) {
    throw new Error('El formulario todavía no está disponible.');
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(payload), redirect: 'follow', credentials: 'omit',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('No pudimos confirmar tu inscripción. Vuelve a intentarlo.');
    let result;
    try { result = await response.json(); } catch {
      throw new Error('No pudimos confirmar tu inscripción. Vuelve a intentarlo.');
    }
    if (result?.ok !== true || result.registro !== payload.submission_id) {
      throw new Error('No pudimos guardar tu inscripción. Revisa tus datos y vuelve a intentarlo.');
    }
    const receipt = { registro: result.registro, qualified: result.qualified === true, duplicate: result.duplicate === true };
    const meetingUrl = googleMeetUrl(result.meeting_url);
    const calendarUrl = googleCalendarTemplateUrl(result.google_calendar_url);
    if (meetingUrl) receipt.meeting_url = meetingUrl;
    if (calendarUrl) receipt.google_calendar_url = calendarUrl;
    if (['queued', 'pending', 'sent', 'processing', 'uncertain', 'unavailable'].includes(result.email_status)) {
      receipt.email_status = result.email_status;
    }
    return receipt;
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error('La confirmación está tardando. Pulsa de nuevo para comprobar tu inscripción.');
    if (error instanceof TypeError) throw new Error('No pudimos conectar. Revisa tu conexión y vuelve a intentarlo.');
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
