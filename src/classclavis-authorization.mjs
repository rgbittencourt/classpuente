const RESOURCE_PATTERN = /^[A-Za-z0-9._:-]{6,160}$/;
const PENDING_LAUNCH_KEY = 'classpuente.pendingLaunch';
const PENDING_LAUNCH_TTL_MS = 10 * 60 * 1000;
const SAFE_LAUNCH_PARAMS = ['source', 'moodle', 'section', 'period_end'];

export function rememberPendingLaunch(search, storage = globalThis.localStorage, now = Date.now()) {
  const params = new URLSearchParams(search || '');
  const values = Object.fromEntries(SAFE_LAUNCH_PARAMS.flatMap((name) => {
    const value = params.get(name)?.trim();
    return value ? [[name, value.slice(0, 2048)]] : [];
  }));
  if (!Object.keys(values).length || !storage) return false;
  storage.setItem(PENDING_LAUNCH_KEY, JSON.stringify({ expiresAt: now + PENDING_LAUNCH_TTL_MS, values }));
  return true;
}

export function consumePendingLaunch(storage = globalThis.localStorage, now = Date.now()) {
  if (!storage) return {};
  const serialized = storage.getItem(PENDING_LAUNCH_KEY);
  storage.removeItem(PENDING_LAUNCH_KEY);
  if (!serialized) return {};
  try {
    const pending = JSON.parse(serialized);
    if (!pending?.expiresAt || pending.expiresAt < now || !pending.values) return {};
    return Object.fromEntries(SAFE_LAUNCH_PARAMS.flatMap((name) => {
      const value = pending.values[name];
      return typeof value === 'string' && value ? [[name, value]] : [];
    }));
  } catch {
    return {};
  }
}

export function importClassClavisAuthorization(location = globalThis.location, history = globalThis.history) {
  const params = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
  const apiBase = params.get('clavis');
  const grant = params.get('grant');
  if (!apiBase && !grant) return null;
  if (!apiBase || !grant) throw new Error('incomplete_classclavis_authorization');
  const parsed = new URL(apiBase);
  const local = parsed.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(parsed.hostname);
  if (parsed.protocol !== 'https:' && !local) throw new Error('invalid_classclavis_url');
  history?.replaceState(null, '', `${location.pathname}${location.search}`);
  return { apiBase: parsed.href.replace(/\/$/, ''), grant };
}

export async function verifyClassClavisAuthorization(connection, fetchImpl = globalThis.fetch) {
  if (!connection?.apiBase || !connection?.grant) throw new Error('classclavis_authorization_missing');
  const response = await fetchImpl(`${connection.apiBase}/application-grants/verify`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${connection.grant}`, 'Content-Type': 'application/json' },
    body: '{}'
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.valid || result.app !== 'classpuente' || !result.capabilities?.includes('activity.configure')) {
    throw new Error(result.error || 'classpuente_authorization_denied');
  }
  return result;
}

export function prepareActivityAuthorization(request, randomUUID = () => globalThis.crypto.randomUUID()) {
  if (!request?.classnotlibro?.enabled) return request;
  const resourceId = `classnotlibro:${randomUUID()}`;
  if (!RESOURCE_PATTERN.test(resourceId)) throw new Error('invalid_activity_resource_id');
  return {
    ...request,
    authorization: { app: 'classnotlibro', capability: 'notebook.enable', resourceId }
  };
}

export function bridgeAuthorizationToExtension(connection, window = globalThis.window, timeoutMs = 2500) {
  if (!connection) return Promise.resolve(false);
  const nonce = globalThis.crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { cleanup(); reject(new Error('classpuente_extension_unavailable')); }, timeoutMs);
    const onMessage = (event) => {
      if (event.source !== window || event.data?.type !== 'CLASSPUENTE_CLAVIS_ACK' || event.data?.nonce !== nonce) return;
      cleanup();
      if (event.data.ok) resolve(true); else reject(new Error(event.data.error || 'classpuente_extension_rejected'));
    };
    const cleanup = () => { clearTimeout(timer); window.removeEventListener('message', onMessage); };
    window.addEventListener('message', onMessage);
    window.postMessage({ type: 'CLASSPUENTE_CLAVIS_CONNECT', nonce, apiBase: connection.apiBase, grant: connection.grant }, window.location.origin);
  });
}
