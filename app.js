// Registers the offline worker and wires the "install on phone" button.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
let installEvent = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installEvent = e;
  const b = document.getElementById('installBtn');
  if (b) b.hidden = false;
});
addEventListener('appinstalled', () => {
  const b = document.getElementById('installBtn');
  if (b) b.hidden = true;
});
document.addEventListener('click', async e => {
  if (e.target.id !== 'installBtn' || !installEvent) return;
  installEvent.prompt();
  await installEvent.userChoice;
  installEvent = null;
  e.target.hidden = true;
});
