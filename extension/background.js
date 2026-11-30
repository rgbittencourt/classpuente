chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.sync.get('moodleSites');
  if (!Array.isArray(stored.moodleSites)) {
    await chrome.storage.sync.set({ moodleSites: [{ origin: 'https://moodle.ifsc.edu.br', label: 'Moodle IFSC', fixed: true }] });
  }
});
