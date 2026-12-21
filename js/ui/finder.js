import { rankTeams, matchPercent, topReasons, profileFor, weightOf, weightsFor, parseFinderHash } from '../engine/finder.js';
import { shuffle } from '../engine/random.js';
import { fullName } from '../engine/teams.js';
import { t, gameTitle, gameDescription } from '../i18n.js';
import { esc, announce, setTitle, reducedMotion, toast } from './dom.js';
import { icon, gameIcon } from './icons.js';
import { topBar, footer, wireChrome } from './chrome.js';
import { teamLogo, wireLogos, logoUrl } from './logo.js';
import { shareOrCopy } from '../share.js';

// Who should you root for?: ten personality questions, one per screen, then a result card. The scoring data
// is the league's finder.json; the words come from i18n by question and option id. A challenge
// link names the challenger's team, either as #t=<team id> or as the last path segment (the
// per-team entry pages, which carry that team's link preview).

const ADVANCE = 220; // the chosen option pulses before the next question slides in
const SUSPENSE = 1200;

export async function startFinder(ctx, game, slug = null) {
  setTitle(`${gameTitle(ctx.league, game.id)} · Superfan`);
  let data;
  try {
    const r = await fetch(new URL(`leagues/${ctx.league.id}/finder.json`, ctx.root));
    if (!r.ok) throw new Error('No finder data');
    data = await r.json();
  } catch {
    ctx.navigate(ctx.urlFor(ctx.league.id), { replace: true });
    return;
  }
  const teamIds = ctx.league.teams.map((team) => team.id);
  const challengerId = (slug && teamIds.includes(slug) && slug) || parseFinderHash(location.hash, teamIds);
  const state = { answers: {}, order: {}, at: 0, locked: false, tint: null };

  const words = () => t().finder;
  const teamOf = (id) => ctx.league.teams.find((team) => team.id === id);

  // Options shuffle once per play, so position never steers the answer; colors keep their rainbow
  // order and the fanbase question its scale, as the data declares.
  function dealOrder() {
    state.order = Object.fromEntries(
      data.questions.map((q) => [q.id, data.shuffle.includes(q.id) ? shuffle(q.options, Math.random) : q.options]),
    );
  }

  function shell(inner, extra = '') {
    ctx.app.innerHTML = `
      <section class="screen finder game-${game.id}"${state.tint ? ` style="background:${state.tint}"` : ''}>
        ${topBar(ctx)}
        ${inner}
        ${extra}
        ${footer()}
      </section>`;
    wireChrome(ctx, () => startFinder(ctx, game, slug));
    wireLogos(ctx.app);
  }

  function reset() {
    state.at = 0;
    state.answers = {};
    state.tint = null;
    dealOrder();
  }

  // The landing screen, in the challenge screens' shape: the mode's blue card with its one-line
  // rule, then, for a challenge link, "Mine is" and the challenger's team where the score
  // would be: the logo straight on the light background, no white plate (the plate is only for
  // the result card, whose background is the team's own color). No prose:
  // the card says what it is. Coming from the home banner skips it (see the end of startFinder).
  function showIntro() {
    reset();
    const challenger = challengerId && teamOf(challengerId);
    shell(`
      <div class="dare">
        <div class="dare-card">
          ${gameIcon(ctx.league, game.id, 'dare-icon')}
          <h1 class="dare-game">${esc(words().title)}</h1>
          <p class="dare-rule">${esc(gameDescription(ctx.league, game.id))}</p>
        </div>
        ${challenger ? `<p class="kicker">${esc(words().mine)}</p>
        ${teamLogo(ctx, challenger, 'finder-dare-logo')}
        <p class="finder-dare-team">${esc(fullName(challenger))}</p>
        <p class="dare-title">${esc(words().yours)}</p>` : ''}
        <button type="button" class="btn primary start" data-act="start">${esc(t().accept)}</button>
        <a class="link" href="${ctx.urlFor(ctx.league.id)}" data-nav>${esc(t().allGames)}</a>
      </div>`);
    ctx.app.querySelector('[data-act="start"]').addEventListener('click', () => showQuestion(0));
  }

  function optionHtml(question, option) {
    const label = words().questions[question.id].options[option.id].text;
    if (option.swatch)
      return `<button type="button" class="finder-option swatch" data-option="${option.id}">
        <span class="finder-chip" style="background:${option.swatch}"></span>${esc(label)}</button>`;
    return `<button type="button" class="finder-option" data-option="${option.id}">
      <span class="finder-emoji" aria-hidden="true">${option.emoji ?? ''}</span>${esc(label)}</button>`;
  }

  function showQuestion(at, back = false) {
    state.at = at;
    state.locked = false;
    const question = data.questions[at];
    const total = data.questions.length;
    // The color question itself stays untinted, so coming back to it does not anchor the choice
    // in the color picked last time; the tint returns from the next question on.
    if (question.id === 'cores') state.tint = null;
    shell(`
      <div class="finder-bar">
        <a class="quit" href="${ctx.urlFor(ctx.league.id)}" data-nav="replace" aria-label="${esc(t().quit)}">${icon('x')}</a>
        ${at > 0 ? `<button type="button" class="finder-back" data-act="back">${icon('caret', 'finder-back-icon')} ${esc(words().back)}</button>` : ''}
        <span class="finder-track"><span class="finder-fill" style="transform:scaleX(${(at + 1) / total})"></span></span>
        <span class="finder-count">${at + 1}/${total}</span>
      </div>
      <div class="finder-question ${back ? 'enter-back' : 'enter'}">
        <h1 class="finder-ask" tabindex="-1">${esc(words().questions[question.id].text)}</h1>
        <div class="finder-options ${question.id === 'cores' ? 'swatches' : ''}">
          ${state.order[question.id].map((o) => optionHtml(question, o)).join('')}
        </div>
      </div>`);
    announce(words().questions[question.id].text);
    ctx.app.querySelector('[data-act="back"]')?.addEventListener('click', () => showQuestion(at - 1, true));
    ctx.app.querySelectorAll('.finder-option').forEach((b) =>
      b.addEventListener('click', () => pick(question, b)),
    );
  }

  // A soft wash of a color over the warm background, precomputed: color-mix is too new for the
  // supported browsers.
  function tintOf(hex) {
    const mix = (a, b) => Math.round(a * 0.18 + b * 0.82);
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255];
    return `rgb(${mix(r, 247)}, ${mix(g, 245)}, ${mix(b, 240)})`;
  }

  function pick(question, button) {
    if (state.locked) return;
    state.locked = true;
    const option = question.options.find((o) => o.id === button.dataset.option);
    state.answers[question.id] = option.id;
    button.classList.add('chosen');
    if (option.swatch) {
      state.tint = tintOf(option.swatch);
      ctx.app.querySelector('.finder').style.background = state.tint;
    }
    const next = state.at + 1;
    setTimeout(
      () => (next < data.questions.length ? showQuestion(next) : showSuspense()),
      reducedMotion() ? 0 : ADVANCE,
    );
  }

  function showSuspense() {
    shell(`<div class="finder-suspense"><p class="finder-ask">${esc(words().suspense)}</p></div>`);
    announce(words().suspense);
    setTimeout(showResult, reducedMotion() ? 300 : SUSPENSE);
  }

  function resultLink(teamId) {
    return new URL(`${ctx.league.id}/${game.id}/${teamId}/`, ctx.root).href;
  }

  function showResult() {
    const rows = rankTeams(data, ctx.league.teams, state.answers);
    const [winner, second, third] = rows;
    const team = winner.team;
    const info = data.teams[team.id];
    const pct = matchPercent(winner.score);
    const profile = profileFor(data, winner);
    const profileLabel = words().profiles[profile.question][profile.option];
    const reasons = topReasons(data, winner).map(
      (r) => words().questions[r.question].options[r.option].reason,
    );
    state.tint = tintOf(info.color);
    const also = [second, third]
      .map(
        (row) => `<li>${teamLogo(ctx, row.team, 'finder-logo-small')}<span>${esc(fullName(row.team))}</span></li>`,
      )
      .join('');
    const weights = weightsFor(winner)
      .map((w) => {
        const label = words().questions[w.question].options[w.option].text;
        return `<li>
          <span class="finder-weight-label">${esc(label)}</span>
          <span class="finder-weight-bar"><span style="transform:scaleX(${w.points / 3})"></span></span>
          <span class="finder-weight-word">${esc(words().weight[weightOf(w.points)])}</span>
        </li>`;
      })
      .join('');
    shell(`
      <div class="finder-result">
        <div class="finder-card" style="background:${info.color}">
          <p class="finder-before">${esc(words().yourTeam)}</p>
          <span class="finder-plate">${teamLogo(ctx, team, 'finder-logo')}</span>
          <h1 class="finder-team" tabindex="-1">${esc(fullName(team))}</h1>
          <p class="finder-match">${pct}${esc(words().match)}</p>
          <p class="finder-profile">${esc(words().profilePrefix + profileLabel)}</p>
          <p class="finder-fanbase">${esc(words().fanbase({ nickname: info.nickname }))}</p>
          <ul class="finder-reasons">${reasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        </div>
        <div class="actions">
          <button type="button" class="btn primary" data-act="share">${icon('share')} ${esc(words().shareBtn)}</button>
        </div>
        <h2 class="finder-also-title">${esc(words().alsoFit)}</h2>
        <ul class="finder-also">${also}</ul>
        <button type="button" class="finder-weights-toggle" data-act="weights" aria-expanded="false">
          ${esc(words().weights)}<span class="finder-chevron" aria-hidden="true"></span>
        </button>
        <div class="finder-weights" hidden>
          <p class="muted">${esc(words().weightsExplain)}</p>
          <ul>${weights}</ul>
        </div>
        <div class="pair">
          <button type="button" class="btn secondary" data-act="again">${icon('again')} ${esc(t().again)}</button>
          <a class="btn secondary" href="${ctx.urlFor(ctx.league.id)}" data-nav="replace">${icon('home')} ${esc(t().home)}</a>
        </div>
      </div>`);
    announce(`${words().yourTeam} ${fullName(team)}`);
    const toggle = ctx.app.querySelector('[data-act="weights"]');
    toggle.addEventListener('click', () => {
      const panel = ctx.app.querySelector('.finder-weights');
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.classList.toggle('open', open);
    });
    ctx.app.querySelector('[data-act="again"]').addEventListener('click', () => { reset(); showQuestion(0); });
    ctx.app.querySelector('[data-act="share"]').addEventListener('click', () =>
      shareResult({ team, info, pct, profileLabel, reasons }),
    );
  }

  // The share card as an image, drawn on the device: team color, logo on its white plate, the
  // match, the profile and the reasons. Falls back to the share text where files cannot be shared.
  async function cardImage({ team, info, pct, profileLabel, reasons }) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const g = canvas.getContext('2d');
    g.fillStyle = info.color;
    g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    const display = (size) => `700 ${size}px 'Barlow Condensed', sans-serif`;
    g.font = display(64);
    g.fillText(words().yourTeam.toUpperCase(), 540, 220);
    // The white plate: some logos are the card's own color and would vanish on it.
    g.beginPath();
    g.roundRect(290, 290, 500, 500, 48);
    g.fill();
    try {
      const img = new Image();
      img.src = logoUrl(ctx, team);
      await img.decode();
      g.drawImage(img, 340, 340, 400, 400);
    } catch {
      g.fillStyle = info.color;
      g.font = display(160);
      g.fillText(team.id.toUpperCase(), 540, 620);
      g.fillStyle = '#fff';
    }
    g.font = display(120);
    g.fillText(fullName(team), 540, 950, 980);
    g.font = display(96);
    g.fillText(`${pct}${words().match}`, 540, 1080);
    g.font = '600 52px sans-serif';
    g.fillText(words().profilePrefix + profileLabel, 540, 1180, 980);
    g.fillText(words().fanbase({ nickname: info.nickname }), 540, 1260, 980);
    g.font = '400 48px sans-serif';
    reasons.forEach((reason, i) => g.fillText(reason, 540, 1400 + i * 76, 980));
    g.font = display(56);
    g.fillText('SUPERFAN', 540, 1760);
    // The image travels alone when forwarded, so it carries the address back.
    g.font = '400 40px sans-serif';
    g.fillStyle = 'rgb(255 255 255 / 0.85)';
    g.fillText('andresuman.github.io/superfan', 540, 1840);
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  }

  async function shareResult(result) {
    const link = resultLink(result.team.id);
    const text = words().share({
      team: fullName(result.team),
      nickname: result.info.nickname,
      pct: result.pct,
      link,
    });
    try {
      const blob = await cardImage(result);
      const file = blob && new File([blob], 'superfan.png', { type: 'image/png' });
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return;
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
    const outcome = await shareOrCopy(text);
    if (outcome === 'copied') toast(t().copied);
    if (outcome === 'failed') toast(t().shareFailed);
  }

  // The home banner already said what this is, so it links here with #play and lands on the
  // first question. A direct or challenge link keeps the landing screen above.
  if (!challengerId && location.hash === '#play') {
    reset();
    showQuestion(0);
  } else showIntro();
}
