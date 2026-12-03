import { t } from '../i18n.js';
import { esc, setTitle } from './dom.js';
import { icon } from './icons.js';
import { topBar, footer, wireChrome } from './chrome.js';

// The start page: one card per sport, each leading to its league's home. Sport names only, never a league's name
// or logo (no league trademarks in the product).
export function renderPicker(ctx) {
  setTitle(t().picker.homeTitle);
  ctx.app.innerHTML = `
    <section class="screen home picker">
      ${topBar(ctx)}
      <h1 class="headline">${esc(t().picker.headline)}</h1>
      <nav class="sports">
        ${ctx.leagues
          .map(
            (l, i) => `
          <a class="sport-card" href="${ctx.urlFor(l.id)}" data-nav style="--i:${i}">
            ${icon(l.icon, 'sport-icon')}
            <span class="sport-name">${esc(t().sports[l.sport].name)}</span>
            ${icon('caret', 'sport-go')}
          </a>`,
          )
          .join('')}
      </nav>
      ${footer()}
    </section>`;
  wireChrome(ctx, () => renderPicker(ctx));
}
