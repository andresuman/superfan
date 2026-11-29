const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => escapes[c]);
}

export function reducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function clearToast() {
  document.querySelector('.toast')?.remove();
}

export function toast(message) {
  clearToast();
  const el = Object.assign(document.createElement('div'), { className: 'toast', textContent: message });
  el.setAttribute('role', 'status');
  document.body.append(el);
  setTimeout(() => el.remove(), 1800);
}

// Screen readers announce changes to a live region that already exists, so the page keeps one (#live, in
// every entry page) and only its text changes. The short delay lets focus settle on the new screen first.
export function announce(text) {
  const live = document.querySelector('#live');
  if (!live) return;
  live.textContent = '';
  setTimeout(() => (live.textContent = text), 100);
}

// The tab title (also used by bookmarks and history) follows the screen and the language.
export function setTitle(text) {
  document.title = text;
}
