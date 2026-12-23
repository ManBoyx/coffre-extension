// Document caché ouvert par background.js, seulement le temps de vider le presse-papiers.
document.addEventListener('copy', (e) => {
  e.preventDefault();
  e.clipboardData.setData('text/plain', '');
});
chrome.runtime.onMessage.addListener((msg, sender, send) => {
  if (sender.id !== chrome.runtime.id || msg?.type !== 'wipe-clipboard') return;
  send({ ok: document.execCommand('copy') });
});
