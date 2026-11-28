import { t, lang, setLang } from '../i18n.js';
import { esc } from './dom.js';

// Pieces shared by several screens: the top bar, the footer and the "about" panel.

export function topBar(ctx) {
  const other = lang() === 'pt' ? 'en' : 'pt';
  return `
    <header class="top">
      <a class="wordmark" href="${ctx.urlFor(ctx.league.id)}" data-nav>SUPER<span>FAN</span></a>
      <button class="lang" type="button" data-lang="${other}" aria-label="Language / Idioma">
        <b>${lang().toUpperCase()}</b> | ${other.toUpperCase()}</button>
    </header>`;
}

export function footer() {
  return `<footer class="footer">${esc(t().footer)} · <button type="button" class="about-link">${esc(t().about)}</button></footer>`;
}

// Wires the language toggle and the about link inside a freshly rendered screen.
export function wireChrome(ctx, rerender) {
  ctx.app.querySelector('[data-lang]')?.addEventListener('click', (e) => {
    setLang(e.currentTarget.dataset.lang);
    rerender();
  });
  ctx.app.querySelector('.about-link')?.addEventListener('click', openAbout);
}

function openAbout() {
  const panel = document.createElement('div');
  panel.className = 'about';
  panel.innerHTML = `
    <div class="about-card" role="dialog" aria-modal="true" aria-label="${esc(t().about)}">
      ${t().aboutText.map((p) => `<p>${esc(p)}</p>`).join('')}
      <button type="button" class="btn primary">${esc(t().close)}</button>
    </div>`;
  const close = () => panel.remove();
  panel.addEventListener('click', (e) => (e.target === panel || e.target.closest('button')) && close());
  document.body.append(panel);
  panel.querySelector('button').focus();
}
