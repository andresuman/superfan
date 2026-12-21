import { t, lang, setLang } from '../i18n.js';
import { esc } from './dom.js';
import { icon } from './icons.js';

// Pieces shared by several screens: the top bar, the footer and the "about" panel.

const INSTAGRAM = 'https://www.instagram.com/andresuman/';
const GITHUB = 'https://github.com/andresuman/superfan';

// The wordmark goes one level up: to the league's home from its inner screens, to the start page (up: null) from there.
export function topBar(ctx, up = ctx.league?.id) {
  const other = lang() === 'pt' ? 'en' : 'pt';
  return `
    <header class="top">
      <a class="wordmark" href="${ctx.urlFor(up)}" data-nav>SUPER<span class="tag">FAN</span></a>
      <button class="lang" type="button" data-lang="${other}" lang="${other === 'pt' ? 'pt-BR' : 'en'}" aria-label="${esc(t().sr.language)}">
        ${['pt', 'en'].map((l) => (l === lang() ? `<b>${l.toUpperCase()}</b>` : l.toUpperCase())).join(' | ')}</button>
    </header>`;
}

export function footer() {
  return `<footer class="footer">
      <p>${esc(t().footer)}</p>
      <p class="footer-credit"><button type="button" class="about-link" aria-haspopup="dialog">${esc(t().by)}</button>${social('icon-link')}</p>
    </footer>`;
}

// The maintainer's Instagram and the project's GitHub repository, as bare icons (footer) or icon and name (about panel).
function social(className, withNames = false) {
  return [
    ['instagram', INSTAGRAM, 'Instagram', t().profile],
    ['github', GITHUB, 'GitHub', t().repo],
  ]
    .map(([id, href, name, describe]) => {
      const label = withNames ? '' : ` aria-label="${esc(describe(name))}"`;
      return `<a class="${className}" href="${href}" target="_blank" rel="noopener"${label}>${icon(id)}${withNames ? ` ${name}` : ''}</a>`;
    })
    .join('');
}

// Wires the language toggle and the about link inside a freshly rendered screen.
export function wireChrome(ctx, rerender) {
  ctx.app.querySelector('[data-lang]')?.addEventListener('click', (e) => {
    setLang(e.currentTarget.dataset.lang);
    rerender();
  });
  ctx.app.querySelector('.about-link')?.addEventListener('click', openAbout);
}

const MAIL = 'andresuman@gmail.com';
const withMail = (html) => html.replace(MAIL, `<a href="mailto:${MAIL}">${MAIL}</a>`);

function openAbout(event) {
  const opener = event.currentTarget;
  const panel = document.createElement('div');
  panel.className = 'about';
  panel.innerHTML = `
    <div class="about-card" role="dialog" aria-modal="true" aria-labelledby="about-title">
      <h2 class="about-title" id="about-title">${esc(t().aboutTitle)}</h2>
      ${t().aboutText.map((p, i, all) => `<p${i === all.length - 1 ? ' class="credits"' : ''}>${withMail(esc(p))}</p>`).join('')}
      <p>${esc(t().madeBy)}</p>
      <div class="social">${social('social-link', true)}</div>
      <button type="button" class="btn neutral">${esc(t().close)}</button>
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
