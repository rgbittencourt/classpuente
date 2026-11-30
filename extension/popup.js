const DEFAULT_SITE = { origin: 'https://moodle.ifsc.edu.br', label: 'Moodle IFSC', fixed: true };
const list = document.getElementById('site-list');
const status = document.getElementById('site-status');
const input = document.getElementById('moodle-url');

document.getElementById('add-site').addEventListener('click', addSite);
render();

async function render() {
  const stored = await chrome.storage.sync.get('moodleSites');
  const sites = Array.isArray(stored.moodleSites) && stored.moodleSites.length ? stored.moodleSites : [DEFAULT_SITE];
  list.replaceChildren();
  sites.forEach(site => {
    const row = document.createElement('div');
    row.className = 'site-row';
    const text = document.createElement('span');
    text.innerHTML = `<b>${escapeHtml(site.label || new URL(site.origin).hostname)}</b><small>${escapeHtml(site.origin)}</small>`;
    row.append(text);
    if (!site.fixed) {
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'remove'; remove.textContent = 'Remover';
      remove.onclick = () => removeSite(site);
      row.append(remove);
    }
    list.append(row);
  });
}

async function addSite() {
  let origin;
  try {
    const url = new URL(input.value.trim());
    if (url.protocol !== 'https:') throw new Error();
    origin = url.origin;
  } catch { return show('Informe um endereço HTTPS válido do Moodle.', true); }
  const pattern = `${origin}/*`;
  try {
    const granted = await chrome.permissions.request({ origins: [pattern] });
    if (!granted) return show('A autorização foi cancelada.', true);
    const id = scriptId(origin);
    const current = await chrome.scripting.getRegisteredContentScripts({ ids: [id] });
    if (current.length) await chrome.scripting.unregisterContentScripts({ ids: [id] });
    await chrome.scripting.registerContentScripts([{ id, matches: [pattern], js: ['content.js'], runAt: 'document_idle', persistAcrossSessions: true }]);
    const stored = await chrome.storage.sync.get('moodleSites');
    const sites = Array.isArray(stored.moodleSites) ? stored.moodleSites : [DEFAULT_SITE];
    if (!sites.some(site => site.origin === origin)) sites.push({ origin, label: new URL(origin).hostname, fixed: false });
    await chrome.storage.sync.set({ moodleSites: sites });
    input.value = ''; show('Moodle autorizado. Atualize a aba dele antes do primeiro uso.'); render();
  } catch (error) { show(`Não consegui autorizar este Moodle: ${error.message || error}`, true); }
}

async function removeSite(site) {
  const pattern = `${site.origin}/*`;
  try {
    await chrome.scripting.unregisterContentScripts({ ids: [scriptId(site.origin)] }).catch(() => {});
    await chrome.permissions.remove({ origins: [pattern] });
    const stored = await chrome.storage.sync.get('moodleSites');
    const sites = (stored.moodleSites || [DEFAULT_SITE]).filter(item => item.origin !== site.origin);
    await chrome.storage.sync.set({ moodleSites: sites });
    show('Autorização removida.'); render();
  } catch (error) { show(`Não consegui remover: ${error.message || error}`, true); }
}

function scriptId(origin) { return `classpuente-${btoa(origin).replace(/[^a-z0-9]/gi, '').slice(0, 24).toLowerCase()}`; }
function show(message, error = false) { status.hidden = false; status.className = `status${error ? ' error' : ''}`; status.textContent = message; }
function escapeHtml(value) { return String(value || '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }
