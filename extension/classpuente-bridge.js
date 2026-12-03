(() => {
  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== location.origin || event.data?.type !== 'CLASSPUENTE_CLAVIS_CONNECT') return;
    const { nonce, apiBase, grant } = event.data;
    chrome.runtime.sendMessage({ type: 'store-classclavis-authorization', apiBase, grant }, (response) => {
      const error = chrome.runtime.lastError?.message;
      window.postMessage({ type: 'CLASSPUENTE_CLAVIS_ACK', nonce, ok: Boolean(response?.ok) && !error, error: error || response?.error || '' }, location.origin);
    });
  });
})();
