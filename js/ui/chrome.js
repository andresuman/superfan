import { t, lang, setLang } from '../i18n.js';
import { esc } from './dom.js';

// Pieces shared by several screens: the top bar, the footer and the "about" panel.

const INSTAGRAM = 'https://www.instagram.com/andresuman/';
const GITHUB = 'https://github.com/andresuman';

export function topBar(ctx) {
  const other = lang() === 'pt' ? 'en' : 'pt';
  return `
    <header class="top">
      <a class="wordmark" href="${ctx.urlFor(ctx.league.id)}" data-nav>SUPER<span>FAN</span></a>
      <button class="lang" type="button" data-lang="${other}" lang="${other === 'pt' ? 'pt-BR' : 'en'}" aria-label="${esc(t().sr.language)}">
        <b>${lang().toUpperCase()}</b> | ${other.toUpperCase()}</button>
    </header>`;
}

export function footer() {
  return `<footer class="footer">${esc(t().footer)}<br><button type="button" class="about-link">${esc(t().by)}</button></footer>`;
}

// Wires the language toggle and the about link inside a freshly rendered screen.
export function wireChrome(ctx, rerender) {
  ctx.app.querySelector('[data-lang]')?.addEventListener('click', (e) => {
    setLang(e.currentTarget.dataset.lang);
    rerender();
  });
  ctx.app.querySelector('.about-link')?.addEventListener('click', openAbout);
}

function openAbout(event) {
  const opener = event.currentTarget;
  const panel = document.createElement('div');
  panel.className = 'about';
  panel.innerHTML = `
    <div class="about-card" role="dialog" aria-modal="true" aria-label="${esc(t().about)}">
      ${t().aboutText.map((p) => `<p>${esc(p)}</p>`).join('')}
      <p>${esc(t().madeBy)} · <a href="${INSTAGRAM}" target="_blank" rel="noopener">Instagram</a> · <a href="${GITHUB}" target="_blank" rel="noopener">GitHub</a></p>
      <button type="button" class="btn primary">${esc(t().close)}</button>
    </div>`;
  const close = () => {
    panel.remove();
    opener.focus();
  };
  panel.addEventListener('click', (e) => (e.target === panel || e.target.closest('button')) && close());
  // Esc closes; Tab cycles through the panel's links and button without leaving it.
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (e.key !== 'Tab') return;
    const items = [...panel.querySelectorAll('a, button')];
    const at = items.indexOf(document.activeElement);
    e.preventDefault();
    items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
  });
  document.body.append(panel);
  panel.querySelector('button').focus();
}
