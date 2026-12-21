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

// The result card wears the team's color with white text. A few team colors (a bright teal,
// an orange) fall short of readable contrast for the card's small lines, so those, and only
// those, darken a shade until white text clears 4.5:1. Challenge colors never change; this
// is the finder card only.
function cardColor(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const luminance = (channels) => {
    const [r, g, b] = channels.map((c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  let scale = 1;
  while (1.05 / (luminance(rgb.map((c) => c * scale)) + 0.05) < 4.5 && scale > 0.5) scale -= 0.02;
  return `rgb(${rgb.map((c) => Math.round(c * scale)).join(' ')})`;
}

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
  const state = { answers: {}, order: {}, at: 0, locked: false };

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
      <section class="screen finder game-${game.id}">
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
    dealOrder();
  }

  // The landing screen, in the challenge screens' shape: the mode's blue card with its one-line
  // rule, then, for a challenge link, "My match" and the challenger's team where the score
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
    // Going back re-shows the saved answer marked, so reviewing never relies on memory.
    const chosen = state.answers[question.id] === option.id ? ' chosen' : '';
    if (option.swatch)
      return `<button type="button" class="finder-option swatch${chosen}" data-option="${option.id}">
        <span class="finder-chip" style="background:${option.swatch}"></span>${esc(label)}</button>`;
    return `<button type="button" class="finder-option${chosen}" data-option="${option.id}">
      <span class="finder-emoji" aria-hidden="true">${option.emoji ?? ''}</span>${esc(label)}</button>`;
  }

  function showQuestion(at, back = false) {
    state.at = at;
    state.locked = false;
    const question = data.questions[at];
    const total = data.questions.length;
    shell(`
      <div class="finder-bar">
        <a class="quit" href="${ctx.urlFor(ctx.league.id)}" data-nav="replace" aria-label="${esc(t().quit)}">${icon('x')}</a>
        <span class="finder-track" role="progressbar" aria-label="${esc(t().sr.progress)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${at}"><span class="finder-fill" style="transform:scaleX(${at / total})"></span></span>
        <span class="finder-count">${at + 1}/${total}</span>
      </div>
      <div class="finder-question ${back ? 'enter-back' : 'enter'}">
        <h1 class="finder-ask" tabindex="-1">${esc(words().questions[question.id].text)}</h1>
        <div class="finder-options ${question.id === 'cores' ? 'swatches' : ''}">
          ${state.order[question.id].map((o) => optionHtml(question, o)).join('')}
        </div>
        <div class="finder-back-row">
          ${at > 0 ? `<button type="button" class="finder-back" data-act="back">${icon('caret', 'finder-back-icon')} ${esc(words().back)}</button>` : ''}
        </div>
      </div>`);
    announce(words().questions[question.id].text);
    ctx.app.querySelector('[data-act="back"]')?.addEventListener('click', () => showQuestion(at - 1, true));
    ctx.app.querySelectorAll('.finder-option').forEach((b) =>
      b.addEventListener('click', () => pick(question, b)),
    );
  }

  function pick(question, button) {
    if (state.locked) return;
    state.locked = true;
    const option = question.options.find((o) => o.id === button.dataset.option);
    state.answers[question.id] = option.id;
    button.classList.add('chosen', 'picked');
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
    const rawProfile = words().profiles[profile.question][profile.option];
    const profileLabel = rawProfile.charAt(0).toUpperCase() + rawProfile.slice(1);
    const reasons = topReasons(data, winner).map(
      (r) => words().questions[r.question].options[r.option].reason,
    );
    const also = [second, third]
      .map(
        (row) => `<li>${teamLogo(ctx, row.team, 'finder-logo-small')}<span>${esc(fullName(row.team))}</span></li>`,
      )
      .join('');
    // Why this match, grouped by fit instead of bars: a bar proportional to internal points
    // would fake a precision the words deliberately avoid. Only groups with answers show.
    const sorted = weightsFor(winner);
    const weights = ['strong', 'some', 'none']
      .map((fit) => [fit, sorted.filter((w) => weightOf(w.points) === fit)])
      .filter(([, items]) => items.length)
      .map(([fit, items]) => `
        <section class="finder-fit-group">
          <h3 class="section-label finder-fit-title">${esc(words().fit[fit])} · ${items.length}</h3>
          <ul>${items
            .map((w) => `<li class="finder-fit-${fit}">
              <span class="finder-fit-dot ${fit}" aria-hidden="true"></span>
              <span>${esc(words().questions[w.question].options[w.option].text)}</span>
            </li>`)
            .join('')}</ul>
        </section>`)
      .join('');
    shell(`
      <div class="finder-result">
        <div class="finder-card" style="background:${cardColor(info.color)}">
          <span class="finder-plate">${teamLogo(ctx, team, 'finder-logo')}</span>
          <h1 class="finder-team" tabindex="-1">${esc(fullName(team))}</h1>
          <p class="finder-match">${pct}%</p>
          <p class="finder-profile">${esc(profileLabel)}</p>
          <ul class="finder-reasons">${reasons
            .map((r) => `<li><span class="finder-check" aria-hidden="true">✓</span>${esc(r)}</li>`)
            .join('')}</ul>
          <p class="finder-fanbase">${esc(words().fanbase({ nickname: info.nickname }))}</p>
        </div>
        <div class="actions">
          <button type="button" class="btn primary" data-act="share">${icon('share')} ${esc(words().shareBtn)}</button>
        </div>
        <h2 class="finder-also-title">${esc(words().alsoFit)}</h2>
        <ul class="finder-also">${also}</ul>
        <button type="button" class="finder-weights-toggle" data-act="weights" aria-expanded="false" aria-controls="finder-weights">
          ${esc(words().whyMatch)}<span class="finder-chevron" aria-hidden="true"></span>
        </button>
        <div class="finder-weights" id="finder-weights" hidden>${weights}</div>
        <div class="pair">
          <button type="button" class="btn secondary" data-act="again">${icon('again')} ${esc(t().again)}</button>
          <a class="btn secondary" href="${ctx.urlFor(ctx.league.id)}" data-nav="replace">${icon('home')} ${esc(t().home)}</a>
        </div>
      </div>`);
    announce(`${fullName(team)}, ${pct}%`);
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

  // The share card as an image, drawn on the device: the same clean card as the result
  // screen, spread over four blocks with story-safe margins top and bottom, since the image
  // travels alone when forwarded. Falls back to the share text where files cannot be shared.
  async function cardImage({ team, info, pct, profileLabel, reasons }) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const g = canvas.getContext('2d');
    const bg = cardColor(info.color);
    g.fillStyle = bg;
    g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    const display = (size) => `700 ${size}px 'Barlow Condensed', sans-serif`;
    // The mode's question, so a forwarded image still says what it is.
    g.font = display(84);
    g.fillText(words().title, 540, 280, 980);
    // Identity: logo on its white plate (some logos are the card's own color and would
    // vanish on it), name, the percent alone and large, the profile as a pill seal.
    g.beginPath();
    g.roundRect(370, 400, 340, 340, 40);
    g.fill();
    try {
      const img = new Image();
      img.src = logoUrl(ctx, team);
      await img.decode();
      g.drawImage(img, 400, 430, 280, 280);
    } catch {
      g.fillStyle = bg;
      g.font = display(140);
      g.fillText(team.id.toUpperCase(), 540, 620);
      g.fillStyle = '#fff';
    }
    g.font = display(118);
    g.fillText(fullName(team), 540, 860, 980);
    g.font = display(170);
    g.fillText(`${pct}%`, 540, 1020);
    g.font = '600 52px sans-serif';
    const pill = Math.min(920, g.measureText(profileLabel).width + 96);
    g.beginPath();
    g.roundRect(540 - pill / 2, 1070, pill, 84, 42);
    g.lineWidth = 3;
    g.strokeStyle = 'rgb(255 255 255 / 0.65)';
    g.stroke();
    g.fillText(profileLabel, 540, 1128, pill - 48);
    // Reasons with their checks, then the fanbase under a fine line.
    g.font = '400 50px sans-serif';
    reasons.forEach((reason, i) => g.fillText(`✓  ${reason}`, 540, 1290 + i * 78, 980));
    g.fillStyle = 'rgb(255 255 255 / 0.35)';
    g.fillRect(160, 1496, 760, 2);
    g.fillStyle = '#fff';
    g.font = '400 44px sans-serif';
    g.fillText(words().fanbase({ nickname: info.nickname }), 540, 1568, 980);
    // The invitation and the address back.
    g.font = display(76);
    g.fillText(words().yours, 540, 1712);
    g.font = display(56);
    g.fillText('SUPERFAN', 540, 1792);
    g.font = '400 40px sans-serif';
    g.fillStyle = 'rgb(255 255 255 / 0.85)';
    g.fillText('andresuman.github.io/superfan', 540, 1856);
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
