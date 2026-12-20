import { youtubeEmbedUrl } from './core.mjs';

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
  if (!whatsappGroupUrl(config.whatsappUrl)) issues.push('grupo de WhatsApp');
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
    return { registro: result.registro, qualified: result.qualified === true, duplicate: result.duplicate === true };
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error('La confirmación está tardando. Pulsa de nuevo para comprobar tu inscripción.');
    if (error instanceof TypeError) throw new Error('No pudimos conectar. Revisa tu conexión y vuelve a intentarlo.');
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
