import { t } from '../i18n.js';
import { esc, setTitle } from './dom.js';

// Shown when the league data could not be loaded (usually a dropped connection).
export function renderLoadError(app, retry) {
  setTitle('Superfan');
  app.innerHTML = `
    <section class="screen load-error">
      <p>${esc(t().loadError)}</p>
      <button type="button" class="btn primary">${esc(t().retry)}</button>
    </section>`;
  app.querySelector('button').addEventListener('click', retry);
}
