chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.sync.get('moodleSites');
  if (!Array.isArray(stored.moodleSites)) {
    await chrome.storage.sync.set({ moodleSites: [{ origin: 'https://moodle.ifsc.edu.br', label: 'Moodle IFSC', fixed: true }] });
  }
});

const CLASSCLAVIS_HOST = 'classclavis-homologacao.rogerio-bittencourt-1a9.workers.dev';

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'store-classclavis-authorization') {
    storeClassClavisAuthorization(message).then(() => sendResponse({ ok: true })).catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }
  if (message?.type === 'issue-activity-authorization') {
    issueActivityAuthorization(message).then((authorization) => sendResponse({ ok: true, authorization })).catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }
  return false;
});

async function storeClassClavisAuthorization({ apiBase, grant }) {
  const url = new URL(apiBase);
  if (url.protocol !== 'https:' || url.hostname !== CLASSCLAVIS_HOST || !String(grant || '').trim()) throw new Error('invalid_classclavis_authorization');
  await chrome.storage.session.set({ classclavisAuthorization: { apiBase: url.href.replace(/\/$/, ''), grant: String(grant) } });
}

async function issueActivityAuthorization({ resourceId }) {
  if (!/^[A-Za-z0-9._:-]{6,160}$/.test(String(resourceId || ''))) throw new Error('invalid_activity_resource_id');
  const stored = await chrome.storage.session.get('classclavisAuthorization');
  const connection = stored.classclavisAuthorization;
  if (!connection?.apiBase || !connection?.grant) throw new Error('classclavis_authorization_missing');
  const response = await fetch(`${connection.apiBase}/activity-authorizations`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${connection.grant}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ app: 'classnotlibro', resourceId })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.grantToken) throw new Error(result.error || 'activity_authorization_denied');
  return { resourceId: result.resourceId, grantToken: result.grantToken, expiresAt: result.expiresAt };
}
