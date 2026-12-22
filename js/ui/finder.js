import { rankTeams, matchPercent, topReasons, profileFor, weightOf, weightsFor } from '../engine/finder.js';
import { shuffle } from '../engine/random.js';
import { gamesOf } from '../engine/games.js';
import { fullName } from '../engine/teams.js';
import { t, gameTitle, gameDescription, finderText } from '../i18n.js';
import { esc, announce, setTitle, reducedMotion, toast } from './dom.js';
import { icon, gameIcon } from './icons.js';
import { topBar, footer, wireChrome } from './chrome.js';
import { teamLogo, wireLogos, logoUrl } from './logo.js';
import { shareOrCopy } from '../share.js';
import { saveMatch } from './records.js';

// Which team fits you?: ten questions of personality and taste, one per screen, then a result card. The scoring data
// is the league's finder.json; the words are the league's finder strings in i18n, by question and option id.
// Nothing here names a league: a league with no fanbase nickname in its data and strings (the MLB, the NBA)
// simply gets no fanbase line on the card or the share image. A shared
// result link names the sender's team as its last path segment (the per-team entry pages, which
// carry that team's link preview).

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

// Each league's scoring data, kept after the first load.
const loaded = new Map();
async function loadData(ctx) {
  const { id } = ctx.league;
  if (!loaded.has(id)) {
    const r = await fetch(new URL(`leagues/${id}/finder.json`, ctx.root));
    if (!r.ok) throw new Error('No finder data');
    loaded.set(id, await r.json());
  }
  return loaded.get(id);
}

// A rounded rectangle path. Canvas has its own roundRect only from Safari 16; the app supports iOS 15.
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export async function startFinder(ctx, game, slug = null) {
  setTitle(`${gameTitle(ctx.league, game.id)} · Superfan`);
  let data;
  try {
    data = await loadData(ctx);
    if (!ctx.live()) return;
  } catch {
    if (!ctx.live()) return;
    ctx.navigate(ctx.urlFor(ctx.league.id), { replace: true });
    return;
  }
  const teamIds = ctx.league.teams.map((team) => team.id);
  const senderId = teamIds.includes(slug) ? slug : null;
  const state = { answers: {}, order: {}, at: 0, locked: false };

  // The one pending step (the next question, the suspense, the result). It is dropped if the player goes back
  // to the previous question or leaves the finder before it runs, so it never draws over another screen.
  let step;
  const later = (fn, ms) => {
    clearTimeout(step);
    step = setTimeout(() => ctx.live() && fn(), ms);
  };

  const words = () => finderText(ctx.league);
  const teamOf = (id) => ctx.league.teams.find((team) => team.id === id);

  // Options shuffle once per play, so position never steers the answer; colors keep their rainbow
  // order and the fanbase question its poles with "either way" last, as the data declares.
  function dealOrder() {
    state.order = Object.fromEntries(
      data.questions.map((q) => [q.id, data.shuffle.includes(q.id) ? shuffle(q.options, Math.random) : q.options]),
    );
  }

  // Only the landing carries the top bar and the footer, like the challenge screens: the bar
  // holds the language selector, and switching language re-renders the screen, which on a
  // screen with state (questions, suspense, result) would wipe the answers. Those screens
  // wear no chrome, exactly like a challenge run and its end screen.
  function shell(inner, chrome = false) {
    ctx.app.innerHTML = `
      <section class="screen finder game-${game.id}">
        ${chrome ? topBar(ctx) : ''}
        ${inner}
        ${chrome ? footer() : ''}
      </section>`;
    if (chrome) wireChrome(ctx, () => startFinder(ctx, game, slug));
    wireLogos(ctx.app);
  }

  function reset() {
    state.at = 0;
    state.answers = {};
    dealOrder();
  }

  // The landing screen, in the challenge screens' shape: the mode's blue card with its one-line
  // rule, then, for a shared result link, "My match" and the sender's team where the score
  // would be: the logo straight on the light background, no white plate (the plate is only for
  // the result card, whose background is the team's own color). No prose:
  // the card says what it is. Coming from the home banner skips it (see the end of startFinder).
  function showIntro() {
    reset();
    const sender = senderId && teamOf(senderId);
    const challenges = gamesOf(ctx.league).length > 1; // a league may have only the finder
    shell(`
      <div class="dare">
        <div class="dare-head">
          ${gameIcon(ctx.league, game.id, 'dare-icon')}
          <h1 class="dare-game">${esc(words().title)}</h1>
          <p class="dare-rule">${esc(gameDescription(ctx.league, game.id))}</p>
        </div>
        ${sender ? `<p class="kicker">${esc(words().mine)}</p>
        ${teamLogo(ctx, sender, 'finder-dare-logo')}
        <p class="finder-dare-team">${esc(fullName(sender))}</p>
        <p class="dare-title">${esc(words().yours)}</p>` : ''}
        <button type="button" class="btn primary start" data-act="start">${esc(words().find)}</button>
        <a class="link" href="${ctx.urlFor(ctx.league.id)}" data-nav>${esc(challenges ? t().allGames : t().home)}</a>
      </div>`, true);
    ctx.app.querySelector('[data-act="start"]').addEventListener('click', () => showQuestion(0));
  }

  function optionHtml(question, option) {
    const label = words().questions[question.id].options[option.id].text;
    // Going back re-shows the saved answer marked, so reviewing never relies on memory.
    const isChosen = state.answers[question.id] === option.id;
    const chosen = isChosen ? ' chosen' : '';
    const pressed = `aria-pressed="${isChosen}"`;
    if (option.swatch)
      return `<button type="button" class="finder-option swatch${chosen}" ${pressed} data-option="${option.id}">
        <span class="finder-chip" style="background:${option.swatch}"></span>${esc(label)}</button>`;
    return `<button type="button" class="finder-option${chosen}" ${pressed} data-option="${option.id}">
      <span class="finder-emoji" aria-hidden="true">${option.emoji ?? ''}</span>${esc(label)}</button>`;
  }

  function showQuestion(at, back = false) {
    clearTimeout(step);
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
        <div class="finder-options ${question.options.some((o) => o.swatch) ? 'swatches' : ''}">
          ${state.order[question.id].map((o) => optionHtml(question, o)).join('')}
        </div>
        <div class="finder-back-row">
          ${at > 0 ? `<button type="button" class="finder-back" data-act="back">${icon('caret', 'finder-back-icon')} ${esc(words().back)}</button>` : ''}
        </div>
      </div>`);
    // Focus moves to the question, so a screen reader reads it and goes on to the options.
    ctx.app.querySelector('.finder-ask').focus({ preventScroll: true });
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
    button.setAttribute('aria-pressed', 'true');
    const next = state.at + 1;
    later(
      () => (next < data.questions.length ? showQuestion(next) : showSuspense()),
      reducedMotion() ? 0 : ADVANCE,
    );
  }

  function showSuspense() {
    shell(`<div class="finder-suspense"><p class="finder-ask">${esc(words().suspense)}</p></div>`);
    announce(words().suspense);
    later(showResult, reducedMotion() ? 300 : SUSPENSE);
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
    saveMatch(ctx.league.id, team.id, pct);
    const profile = profileFor(data, winner);
    const rawProfile = words().profiles[profile.question][profile.option];
    const profileLabel = rawProfile.charAt(0).toUpperCase() + rawProfile.slice(1);
    // A reason is the answer itself, as the player just tapped it: short, parallel, recognizable.
    const reasons = topReasons(data, winner).map((r) => words().questions[r.question].options[r.option].text);
    const also = [second, third]
      .map(
        (row) => `<li>${teamLogo(ctx, row.team, 'finder-logo-small')}<span>${esc(fullName(row.team))}</span></li>`,
      )
      .join('');
    // Why this match, grouped by fit instead of bars: a bar proportional to internal points
    // would fake a precision the words deliberately avoid. Only answers that fit are listed:
    // the percent is a friendly affinity score, and a list of misses would argue with it.
    // Only groups with answers show.
    const sorted = weightsFor(winner);
    const weights = ['strong', 'some']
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
          ${info.nickname && words().fanbase ? `<p class="finder-fanbase">${esc(words().fanbase({ nickname: info.nickname }))}</p>` : ''}
        </div>
        <div class="actions">
          <button type="button" class="btn primary" data-act="share">${icon('share')} ${esc(words().shareBtn)}</button>
        </div>
        <h2 class="finder-also-title">${esc(words().alsoFit)}</h2>
        <ul class="finder-also">${also}</ul>
        <div class="finder-why-box">
        <button type="button" class="finder-weights-toggle" data-act="weights" aria-expanded="false" aria-controls="finder-weights">
          <span class="finder-why"><span class="finder-why-title">${esc(words().whyMatch)}</span><span class="finder-why-hint">${esc(words().whyHint)}</span></span>
          <span class="finder-chevron" aria-hidden="true"></span>
        </button>
        <div class="finder-weights" id="finder-weights" hidden>${weights}</div>
        </div>
        <div class="pair">
          <button type="button" class="btn secondary" data-act="again">${icon('again')} ${esc(t().again)}</button>
          <a class="btn secondary" href="${ctx.urlFor(ctx.league.id)}" data-nav="replace">${icon('home')} ${esc(t().home)}</a>
        </div>
      </div>`);
    // The percent stands alone on the card, so the announcement keeps the suspense's words
    // as its context: "Your match is: <team>, 86%".
    ctx.app.querySelector('.finder-team').focus({ preventScroll: true });
    announce(`${words().suspense.replace('…', '')}: ${fullName(team)}, ${pct}%`);
    const toggle = ctx.app.querySelector('[data-act="weights"]');
    toggle.addEventListener('click', () => {
      const panel = ctx.app.querySelector('.finder-weights');
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.classList.toggle('open', open);
      // It opens near the bottom of the screen: bring what opened into view.
      if (open) panel.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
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
    // Text never squeezes: a line too wide for the card shrinks its font until it fits,
    // so every line renders at a true width. Returns the size used.
    const fit = (text, size, font, max = 940) => {
      let used = size;
      g.font = font(used);
      while (g.measureText(text).width > max && used > 30) {
        used -= 2;
        g.font = font(used);
      }
      return used;
    };
    // Four groups with the same air between them, all inside the story-safe band (about
    // 250 px at the top for the poster's name, 250 at the bottom for reply and like):
    // "My match", the sender introducing the team; the team's identity; why it fits; and the
    // mode's question, now asked of whoever sees it, with the signature, so a forwarded image
    // still says what it is and invites the viewer to play.
    g.font = display(84);
    g.fillText(words().mine, 540, 320);
    // Identity: logo on its white plate (some logos are the card's own color and would
    // vanish on it), name, the percent alone and large, the profile as a pill seal.
    roundRect(g, 400, 375, 280, 280, 40);
    g.fill();
    try {
      const img = new Image();
      img.src = logoUrl(ctx, team);
      await img.decode();
      // The logo keeps its own proportion inside the plate, as on the result screen:
      // forcing a square stretches any logo that is not one.
      const scale = Math.min(228 / img.naturalWidth, 228 / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      g.drawImage(img, 540 - w / 2, 515 - h / 2, w, h);
    } catch {
      g.fillStyle = bg;
      g.font = display(120);
      g.fillText(team.id.toUpperCase(), 540, 557);
      g.fillStyle = '#fff';
    }
    fit(fullName(team), 110, display);
    g.fillText(fullName(team), 540, 795);
    g.font = display(160);
    g.fillText(`${pct}%`, 540, 960);
    const pillSize = fit(profileLabel, 52, (size) => `600 ${size}px sans-serif`, 824);
    const pill = g.measureText(profileLabel).width + 96;
    roundRect(g, 540 - pill / 2, 995, pill, 80, 40);
    g.lineWidth = 3;
    g.strokeStyle = 'rgb(255 255 255 / 0.65)';
    g.stroke();
    g.font = `600 ${pillSize}px sans-serif`;
    g.fillText(profileLabel, 540, 1049);
    // Why it fits: the reasons with their checks, all three at one size (the longest line
    // sets it), and in football the fanbase right under them, as one more fact about the
    // team. Without it the reasons sit a little lower, so the groups stay balanced.
    const lines = reasons.map((reason) => `✓  ${reason}`);
    let reasonSize = 50;
    g.font = `400 ${reasonSize}px sans-serif`;
    while (Math.max(...lines.map((line) => g.measureText(line).width)) > 940 && reasonSize > 34) {
      reasonSize -= 2;
      g.font = `400 ${reasonSize}px sans-serif`;
    }
    const fanbase = info.nickname && words().fanbase ? words().fanbase({ nickname: info.nickname }) : '';
    const reasonsY = fanbase ? 1170 : 1205;
    // One block, centered as a whole, its lines aligned left so the checks stand in a column.
    const left = 540 - Math.max(...lines.map((line) => g.measureText(line).width)) / 2;
    g.textAlign = 'left';
    lines.forEach((line, i) => g.fillText(line, left, reasonsY + i * 66));
    g.textAlign = 'center';
    if (fanbase) {
      fit(fanbase, 44, (size) => `600 ${size}px sans-serif`);
      g.fillText(fanbase, 540, 1372);
    }
    // The invitation and the address in full white: at 85% the address fell below
    // readable contrast on the brightest team colors.
    fit(words().title, 72, display);
    g.fillText(words().title, 540, 1508);
    // The wordmark as on the site: SUPER, then FAN on the yellow sticker tag, tilted.
    g.font = display(64);
    const superWidth = g.measureText('SUPER').width;
    const fanWidth = g.measureText('FAN').width;
    const pad = 9;
    const tagWidth = fanWidth + pad * 2;
    const markLeft = 540 - (superWidth + 6 + tagWidth) / 2;
    g.textAlign = 'left';
    g.fillText('SUPER', markLeft, 1602);
    g.save();
    g.translate(markLeft + superWidth + 6 + tagWidth / 2, 1580);
    g.rotate((-4 * Math.PI) / 180);
    g.fillStyle = '#ffd43b';
    roundRect(g, -tagWidth / 2, -36, tagWidth, 66, 6);
    g.fill();
    g.fillStyle = '#15171a';
    g.textAlign = 'center';
    g.fillText('FAN', 0, 22);
    g.restore();
    g.textAlign = 'center';
    g.font = '400 44px sans-serif';
    g.fillText('andresuman.github.io/superfan', 540, 1670);
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  }

  async function shareResult(result) {
    const link = resultLink(result.team.id);
    // Like the challenges: the league's emoji, the sentence, then the link on its own line.
    const text = `${ctx.league.emoji} ${words().share({ team: fullName(result.team), pct: result.pct })}\n${link}`;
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
  // first question. A direct or shared result link keeps the landing screen above.
  if (!senderId && location.hash === '#play') {
    reset();
    showQuestion(0);
  } else showIntro();
}
