/** Proposed webinar events. The caller owns consent, Pixel loading and CRM acknowledgments. */
const REGISTRATION_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,199}$/;
const ACTIVITY_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,99}$/;
const PAGE_TYPES = new Set(['registration', 'confirmation']);
// Keep answer codes fixed: labels, arbitrary form values and personal data are never analytics properties.
const DOG_CONTEXTS = new Set(['concern_with_help', 'concern_no_help', 'learning', 'no_dog']);
const ACTIONS = Object.freeze({
  whatsapp: { event: 'WebinarWhatsAppClick', step: 'whatsapp_click', destination: 'whatsapp_group' },
  instagram: { event: 'WebinarInstagramClick', step: 'instagram_click', destination: 'instagram_dm' },
  calendar: { event: 'WebinarCalendarDownload', step: 'calendar_download', destination: 'calendar' },
  google_calendar: { event: 'WebinarGoogleCalendarClick', step: 'google_calendar_click', destination: 'google_calendar' },
});

/**
 * A synchronous sink receives send(method, eventName, parameters, {eventID}).
 * Methods return true when at least one event was emitted. No DOM or network work.
 */
export function createWebinarTracker({
  enabled = false, send, activityId, storage = null,
  uuid = () => globalThis.crypto?.randomUUID?.(),
} = {}) {
  const activity = typeof activityId === 'string' ? activityId.trim() : '';
  const active = enabled === true && typeof send === 'function' && ACTIVITY_ID.test(activity);
  const sent = new Set();
  let anonymousId;

  function instanceId() {
    if (anonymousId) return anonymousId;
    let candidate;
    try { candidate = uuid(); } catch { /* Analytics must never block the funnel. */ }
    anonymousId = typeof candidate === 'string' && REGISTRATION_ID.test(candidate) ? candidate
      : `anonymous-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
    return anonymousId;
  }

  function base(pageType, step) {
    return { content_name: activity, event_slug: activity,
      funnel_type: 'webinar', page_type: pageType, step };
  }

  function emit({ method, event, params, scope, kind, persistent = true }) {
    if (!active) return false;
    const key = `entrenandog:webinar:tracked:${activity}:${scope}:${kind}`;
    if (sent.has(key)) return false;
    if (persistent) {
      try { if (storage?.getItem(key) === '1') { sent.add(key); return false; } } catch {
        // Private browsing or storage restrictions still permit instance-local deduplication.
      }
    }
    try { send(method, event, params, { eventID: `webinar:${activity}:${scope}:${kind}` }); }
    catch { return false; }
    sent.add(key);
    if (persistent) {
      try { storage?.setItem(key, '1'); } catch { /* Keep the in-memory marker. */ }
    }
    return true;
  }

  function registration(input = {}, pageType = 'confirmation') {
    const registro = input?.registro;
    if (!active || typeof registro !== 'string' || !REGISTRATION_ID.test(registro) || !PAGE_TYPES.has(pageType)) return false;
    const scope = `registration:${registro}`;
    const params = { ...base(pageType, 'registration_completed'), status: true };
    if (DOG_CONTEXTS.has(input?.etapa_perro)) params.etapa_perro = input.etapa_perro;
    return emit({ method: 'track', event: 'CompleteRegistration', params,
      scope, kind: 'registration' });
  }

  return {
    pageView(pageType = 'registration') {
      if (!active || !PAGE_TYPES.has(pageType) || sent.has('page_view')) return false;
      const emitted = emit({ method: 'track', event: 'PageView',
        params: base(pageType, 'page_view'), scope: `instance:${instanceId()}`,
        kind: 'page_view', persistent: false });
      if (emitted) sent.add('page_view');
      return emitted;
    },
    registration,
    confirmation(input = {}) {
      const registro = input?.registro;
      if (!active || typeof registro !== 'string' || !REGISTRATION_ID.test(registro)) return false;
      const registered = registration(input, 'confirmation');
      const viewed = emit({ method: 'trackCustom', event: 'WebinarConfirmationViewed',
        params: base('confirmation', 'confirmation_viewed'),
        scope: `registration:${registro}`, kind: 'confirmation' });
      return registered || viewed;
    },
    action(kind, options = {}) {
      const { pageType = 'confirmation', registro = null } = options ?? {};
      if (!active || !Object.hasOwn(ACTIONS, kind) || !PAGE_TYPES.has(pageType)) return false;
      if (registro !== null && (typeof registro !== 'string' || !REGISTRATION_ID.test(registro))) return false;
      const action = ACTIONS[kind];
      const params = { ...base(pageType, action.step), destination: action.destination };
      if (kind === 'instagram') params.keyword = 'LISTO';
      return emit({ method: 'trackCustom', event: action.event, params,
        scope: registro === null ? `instance:${instanceId()}` : `registration:${registro}`,
        kind });
    },
  };
}
