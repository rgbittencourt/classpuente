const RESOURCE_PATTERN = /^[A-Za-z0-9._:-]{6,160}$/;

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
