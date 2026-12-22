import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { findGame } from '../js/engine/games.js';
import { newRun, current, answer } from '../js/engine/run.js';
import { bestFor, saveResult, markPlayed } from '../js/ui/records.js';

// The play screen is tested against a fake DOM: the app root stores its markup as a string, and
// querySelector/querySelectorAll return stubs. Enough of the real screen runs to click the quit
// button and to answer questions, without a browser.

// navigator is getter-only on globalThis in Node, so it is defined rather than assigned.
Object.defineProperty(globalThis, 'navigator', { value: { language: 'en-US' }, configurable: true });
// The page's one live region (#live), as in the entry pages.
const liveRegion = { textContent: '' };
// Document click listeners are kept, so a test can tap anywhere on the page (the hold after a miss listens there).
const documentClicks = new Set();
const tapPage = (target) => [...documentClicks].forEach((fn) => fn({ target }));
Object.defineProperty(globalThis, 'document', {
  value: {
    documentElement: { lang: 'en' },
    addEventListener: (type, fn) => type === 'click' && documentClicks.add(fn),
    removeEventListener: (type, fn) => documentClicks.delete(fn),
    querySelector: (sel) => (sel === '#live' ? liveRegion : null),
    createElement: () => elementStub(),
    body: { append() {} },
  },
  configurable: true,
});
globalThis.CSS = { escape: (s) => s };
globalThis.matchMedia = () => ({ matches: false });

const store = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  value: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
  configurable: true,
});

const { startRun } = await import('../js/ui/play.js');
const { renderHome } = await import('../js/ui/home.js');
const { renderLoadError } = await import('../js/ui/error.js');
const { startFinder } = await import('../js/ui/finder.js');

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const nfl = { ...read('leagues/nfl/league.json'), teams: read('leagues/nfl/teams.json') };

// The screen's timers run on a mocked clock: tests advance it instead of waiting, so the suite runs in moments.
// (The 400 ms advance, 1.2 s hold and 250 ms clock tick are the real values; only the waiting is simulated.)
mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
const sleep = async (ms) => {
  mock.timers.tick(ms);
  await Promise.resolve();
};

function elementStub() {
  const listeners = new Map();
  const classes = [];
  return {
    textContent: '',
    style: {},
    dataset: {},
    classes,
    classList: { add: (...names) => classes.push(...names), remove: () => {} },
    isConnected: false,
    setAttribute: () => {},
    addEventListener: (type, fn) => listeners.set(type, fn),
    click: () => listeners.get('click')?.(),
    insertAdjacentHTML: () => {},
    focus: () => {},
  };
}

function fakeApp() {
  let shell = '';
  let subjectHtml = '';
  let answersHtml = '';
  const quit = elementStub();
  const big = elementStub();
  const time = elementStub();
  const count = elementStub();
  const fill = elementStub();
  const tick = elementStub();
  const pins = [elementStub(), elementStub(), elementStub()];
  const mticks = [elementStub(), elementStub()];
  const subject = elementStub();
  const answers = elementStub();
  let answerButtons = [];
  Object.defineProperty(subject, 'innerHTML', {
    set(v) {
      subjectHtml = v;
    },
    get() {
      return subjectHtml;
    },
  });
  Object.defineProperty(answers, 'innerHTML', {
    set(v) {
      answersHtml = v;
      answerButtons = [...v.matchAll(/data-key="([^"]+)"/g)].map((m) => {
        const b = elementStub();
        b.dataset.key = m[1];
        return b;
      });
    },
    get() {
      return answersHtml;
    },
  });
  const app = {
    set innerHTML(v) {
      shell = v;
    },
    get innerHTML() {
      // The shell's bar is rendered once; celebrate() updates the live fill elements instead of
      // re-rendering, so the composed markup mirrors their transforms.
      let out = shell
        .replace('<div class="subject"></div>', `<div class="subject">${subjectHtml}</div>`)
        .replace('<div class="answers"></div>', `<div class="answers">${answersHtml}</div>`);
      return out.replace(/transform:scaleX\([\d.]+\)/g, () => `transform:${fill.style.transform ?? 'scaleX(0)'}`);
    },
    querySelector(sel) {
      if (sel === '.quit') return quit;
      if (sel === '.subject') return subject;
      if (sel === '.answers') return answers;
      if (sel === '.big') return big;
      if (sel === '.time') return time;
      if (sel === '.count') return count;
      if (sel === '.fill') return fill;
      if (sel === '.tick') return tick;
      if (sel === 'h1') return elementStub();
      if (sel === '[data-act="share"]' || sel === '[data-act="again"]') return elementStub();
      if (sel === '.play') {
        const el = elementStub();
        el.dataset.seed = /data-seed="([^"]+)"/.exec(app.innerHTML)?.[1];
        return el;
      }
      const m = /^\.answer\[data-key="([^"]+)"\]$/.exec(sel);
      if (m) return answerButtons.find((b) => b.dataset.key === m[1]) ?? elementStub();
      return null;
    },
    querySelectorAll(sel) {
      if (sel === '.answer') return answerButtons;
      if (sel === '.pin') return pins;
      if (sel === '.mtick') return mticks;
      return [];
    },
  };
  return { app, quit, pins, mticks, tick, fill, subject, answers, get html() { return app.innerHTML; }, get answerButtons() { return answerButtons; } };
}

function ctxFor(fake) {
  const navigated = [];
  return {
    ctx: {
      app: fake.app,
      root: new URL('../', import.meta.url),
      league: nfl,
      navigate: (href) => navigated.push(href),
      urlFor: (leagueId, gameId) => (gameId ? `/${leagueId}/${gameId}/` : `/${leagueId}/`),
    },
    navigated,
  };
}

// Drives a run by mirroring it exactly (same seed), so the right answers are known.
function driver(fake, game) {
  const seed = /data-seed="([^"]+)"/.exec(fake.html)[1];
  let mirror = newRun(game, nfl, seed);
  return {
    async correct(n) {
      for (let k = 0; k < n; k++) {
        const key = current(mirror).answer.key;
        mirror = answer(mirror, key, 100);
        fake.answerButtons.find((b) => b.dataset.key === key).click();
        await sleep(450);
      }
    },
  };
}

const fillsIn = (html) => [...html.matchAll(/transform:scaleX\(([\d.]+)\)/g)].map((m) => Number(m[1]));
const pinsIn = (html) =>
  [...html.matchAll(/class="pin ([^"]*)" style="left:([^"]*)">([^<]*)</g)].map((m) => ({ cls: m[1].trim(), left: m[2], content: m[3] }));
const tickIn = (html) => /class="tick" style="left:([^"]*)"/.exec(html)?.[1] ?? null;
const mticksIn = (html) =>
  [...html.matchAll(/class="mtick ([^"]*)" style="left:([^"]*)"/g)].map((m) => ({ cls: m[1], left: m[2] }));

test('quitting mid-run saves nothing and goes home', () => {
  const fake = fakeApp();
  const { ctx, navigated } = ctxFor(fake);
  startRun(ctx, findGame('teams'));
  assert.match(fake.html, /class="quit" aria-label="Quit"/, 'a quit button with a label is in the bar');
  fake.quit.click();
  assert.deepEqual(navigated, ['/nfl/'], 'quit goes to the league home');
  assert.equal(bestFor('nfl', 'teams'), null, 'no partial record was saved');
});

// A miss on the first question: a wrong option is tapped, and the right answer stays on screen for a moment.
function missFirst(fake) {
  const seed = /data-seed="([^"]+)"/.exec(fake.html)[1];
  const q = current(newRun(findGame('teams'), nfl, seed));
  fake.answerButtons.find((b) => b.dataset.key !== q.answer.key).click();
}

test('a tap during the hold after a miss shows the end screen at once', async () => {
  const fake = fakeApp();
  const { ctx } = ctxFor(fake);
  startRun(ctx, findGame('teams'));
  missFirst(fake);
  await sleep(200);
  tapPage({ closest: () => null });
  assert.match(fake.html, /class="screen end/, 'the end screen shows');
});

test('quitting during the hold after a miss goes home without showing the end screen', async () => {
  const fake = fakeApp();
  const { ctx, navigated } = ctxFor(fake);
  startRun(ctx, findGame('teams'));
  missFirst(fake);
  await sleep(200);
  // The tap reaches the page's listener first (capture), then the quit button.
  tapPage({ closest: (sel) => (sel === '.quit' ? fake.quit : null) });
  fake.quit.click();
  assert.doesNotMatch(fake.html, /class="screen end/, 'no end screen flashes before the home');
  assert.deepEqual(navigated, ['/nfl/'], 'quit goes to the league home');
  await sleep(1500);
  assert.doesNotMatch(fake.html, /class="screen end/, 'the hold does not show it later either');
});

test('a medal mid-run pulses the pin and is announced, with no written flash', async () => {
  const fake = fakeApp();
  const { ctx } = ctxFor(fake);
  startRun(ctx, findGame('teams'));
  // The seed in the markup lets the run be mirrored exactly, so the right answers are known.
  const seed = /data-seed="([^"]+)"/.exec(fake.html)[1];
  let mirror = newRun(findGame('teams'), nfl, seed);
  for (let n = 0; n < 10; n++) {
    const key = current(mirror).answer.key;
    mirror = answer(mirror, key, 100);
    fake.answerButtons.find((b) => b.dataset.key === key).click();
    await sleep(450);
  }
  await sleep(150);
  assert.ok(liveRegion.textContent.includes('Bronze medal!'), 'the live region announces the medal');
  assert.ok(fake.pins[0].classes.includes('pulse'), 'the bronze pin pulses');
  assert.ok(!fake.html.includes('medal-flash'), 'no central flash');
  assert.ok(!fake.html.includes('Passed!'), 'no written Passed! badge');
});

test('the bar is one continuous track with emoji pins and no numbers', () => {
  const fake = fakeApp();
  const { ctx } = ctxFor(fake);
  startRun(ctx, findGame('teams'));
  assert.ok(!fake.html.includes('class="seg"'), 'no segments');
  assert.deepEqual(fillsIn(fake.html), [0], 'no fill yet');
  const pins = pinsIn(fake.html);
  assert.deepEqual(
    pins.map((p) => p.content),
    ['🥉', '🥈', '🥇'],
    'three emoji pins',
  );
  assert.deepEqual(
    pins.map((p) => p.left),
    ['31.25%', '65.625%', '100%'],
    'pins centered on the thresholds, gold flush with the end of the bar',
  );
  assert.ok(!fake.html.includes('class="n"'), 'no threshold numbers on the bar');
});

test('the bar marks bronze and silver with small ticks inside the track, and no tick for gold', () => {
  const fake = fakeApp();
  const { ctx } = ctxFor(fake);
  startRun(ctx, findGame('teams'));
  const mticks = mticksIn(fake.html);
  assert.equal(mticks.length, 2, 'two ticks inside the track');
  assert.deepEqual(
    mticks.map((m) => m.left),
    ['31.25%', '65.625%'],
    'ticks centered on the bronze and silver thresholds',
  );
  assert.ok(mticks[0].cls.includes('bronze'), 'the first tick is bronze');
  assert.ok(mticks[1].cls.includes('silver'), 'the second tick is silver');
  assert.ok(!fake.html.includes('mtick gold'), 'gold has no tick — the end of the bar is gold');
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.fill \{[^}]*background: var\(--game\)/, 'the fill is in the game color');
  assert.match(css, /\.mtick\.bronze \{[^}]*background: #b87333/, 'the bronze tick is bronze');
  assert.match(css, /\.mtick\.silver \{[^}]*background: #7a8087/, 'the silver tick is dark grey');
  assert.match(css, /\.mtick \{[^}]*opacity: 0\.55/, 'an unreached tick is dimmed, not invisible');
  assert.match(css, /\.pin \{[^}]*opacity: 0\.55/, 'an unreached pin is dimmed to 0.55');
  assert.match(css, /\.mtick \{[^}]*top: 0\.05rem/, 'the tick sits inside the track');
  assert.match(css, /\.pin\.gold \{[^}]*transform: translateX\(-100%\)/, 'gold is right-aligned at the end');
  assert.match(css, /\.tick \{[^}]*top: -0\.25rem/, 'the friend tick is centered on the bar');
  assert.match(css, /\.tick \{[^}]*background: var\(--ink\)/, 'the friend tick stays black');
});

test('the fill keeps a rounded left end at every fill level', () => {
  const fake = fakeApp();
  const { ctx } = ctxFor(fake);
  startRun(ctx, findGame('teams'));
  // The fill is sized with scaleX, which collapses its own border-radius to ~1px in the
  // render (the live bar showed a square left end at 3/32, 5/32 and 10/32), so the
  // rounding must live on an untransformed clip wrapper around the fill.
  const clip = '<div class="fillclip"><div class="fill" style="transform:scaleX(0)"></div></div>';
  const clipAt = fake.html.indexOf(clip);
  assert.ok(clipAt >= 0, 'the fill sits inside a clip wrapper');
  assert.ok(fake.html.indexOf('class="mtick', clipAt + clip.length) > clipAt, 'the medal ticks are outside the wrapper, so they are not clipped');
  assert.ok(fake.html.indexOf('class="pin', clipAt + clip.length) > clipAt, 'the medal pins are outside the wrapper');
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.fillclip \{[^}]*overflow: hidden/, 'the wrapper clips the fill to the pill shape');
  assert.match(css, /\.fillclip \{[^}]*border-radius: 99px/, 'the wrapper carries the pill rounding');
  assert.doesNotMatch(css, /\.fillclip \{[^}]*transform:/, 'the rounding lives on an untransformed element, so it survives the fill growing');
});

test('the gold pin is positioned by .pin alone, not by the gold screen', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  // A bare .gold rule (display:flex + position:relative, for the perfect-run screen)
  // used to beat .pin on equal specificity — it comes later in the file — and turned
  // the gold pin into a full-track-width flex box parked at 50% of the bar.
  assert.doesNotMatch(css, /^\.gold \{/m, 'no bare .gold rule that can hijack the gold pin');
  assert.match(css, /\.gold-screen \{[^}]*position: relative/, 'the perfect-run screen keeps its own scoped class');
});

test('the bar fills continuously as the score grows', async () => {
  const fake = fakeApp();
  const { ctx } = ctxFor(fake);
  const game = findGame('teams');
  startRun(ctx, game);
  const drive = driver(fake, game);
  await drive.correct(5);
  assert.deepEqual(fillsIn(fake.html), [0.15625], 'score 5 fills the bar a little');
  await drive.correct(5);
  assert.deepEqual(fillsIn(fake.html), [0.3125], 'score 10 fills the bar to the bronze mark');
  assert.ok(fake.pins[0].classes.includes('got'), 'bronze lights at 10');
  assert.ok(fake.mticks[0].classes.includes('got'), 'the bronze tick lights at 10');
  await drive.correct(4);
  assert.deepEqual(fillsIn(fake.html), [0.4375], 'score 14 grows the bar further');
});

test("the friend's tick sits on the continuous track", () => {
  const cases = [
    [10, '31.25%'],
    [14, '43.75%'],
    [21, '65.625%'],
    [32, '100%'],
  ];
  for (const [score, left] of cases) {
    const fake = fakeApp();
    const { ctx } = ctxFor(fake);
    startRun(ctx, findGame('teams'), { score, timeMs: 72000, seed: 'k9f2' });
    assert.equal(tickIn(fake.html), left, `a friend on ${score} sits at ${left}`);
  }
  const fresh = fakeApp();
  const { ctx } = ctxFor(fresh);
  startRun(ctx, findGame('teams'), { score: 0, timeMs: 0, seed: 'k9f2' });
  assert.equal(tickIn(fresh.html), null, 'a friend on 0 has no tick');
});

test('the question phrase is rendered once and stays put across questions', async () => {
  const fake = fakeApp();
  const { ctx } = ctxFor(fake);
  startRun(ctx, findGame('teams'));
  const ask = /<p class="ask">([^<]*)<\/p>/.exec(fake.html);
  assert.ok(ask, 'the phrase is rendered');
  assert.equal((fake.html.match(/class="ask"/g) || []).length, 1, 'the phrase appears once');
  const seed = /data-seed="([^"]+)"/.exec(fake.html)[1];
  let mirror = newRun(findGame('teams'), nfl, seed);
  const key = current(mirror).answer.key;
  mirror = answer(mirror, key, 100);
  fake.answerButtons.find((b) => b.dataset.key === key).click();
  await sleep(450);
  const ask2 = /<p class="ask">([^<]*)<\/p>/.exec(fake.html);
  assert.equal(ask2[1], ask[1], 'the phrase is identical on the next question');
  assert.equal((fake.html.match(/class="ask"/g) || []).length, 1, 'the phrase still appears once');
});

test('only the subject and the answers slide in per question', async () => {
  const fake = fakeApp();
  const { ctx } = ctxFor(fake);
  startRun(ctx, findGame('teams'));
  assert.ok(fake.subject.classes.includes('enter'), 'the subject slides in');
  assert.ok(fake.answers.classes.includes('enter'), 'the answers slide in');
  assert.match(fake.html, /<p class="ask">/, 'the phrase carries no entrance class');
  const seed = /data-seed="([^"]+)"/.exec(fake.html)[1];
  let mirror = newRun(findGame('teams'), nfl, seed);
  const key = current(mirror).answer.key;
  mirror = answer(mirror, key, 100);
  fake.answerButtons.find((b) => b.dataset.key === key).click();
  await sleep(450);
  assert.ok(fake.subject.classes.includes('enter'), 'the subject slides in again');
  assert.ok(fake.answers.classes.includes('enter'), 'the answers slide in again');
  assert.equal((fake.html.match(/class="ask"/g) || []).length, 1, 'the phrase is still a single plain element');
});

test('the subject area has a fixed min-height per game', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.game-teams \.subject \{[^}]*min-height:/, 'teams fixes its subject height');
  assert.match(css, /\.game-cities \.subject, \.game-divisions \.subject \{[^}]*min-height:/, 'cities and divisions fix theirs');
  assert.match(css, /\.game-stadiums \.subject \{[^}]*min-height:/, 'stadiums fixes its subject height');
  assert.match(css, /\.subject\.enter, \.answers\.enter \{ animation: slide 200ms both; \}/, 'only the subject and the answers slide in');
});

test('the jersey stripe is the same width whatever the name', async () => {
  // The fake DOM has no layout, so widths are not measurable here: the stripe's width is
  // 100% of .subject (see .jersey), so the regression guard is that .subject spans the full
  // column width instead of shrink-wrapping to the name — plus the stripe markup itself is
  // identical on a short name and a long one.
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.subject \{[^}]*width: 100%/, 'the subject spans the full column width');
  assert.match(css, /\.jersey \{[^}]*width: 100%/, 'the stripe fills the subject');
  const fake = fakeApp();
  const { ctx } = ctxFor(fake);
  startRun(ctx, findGame('teams'));
  const seed = /data-seed="([^"]+)"/.exec(fake.html)[1];
  let mirror = newRun(findGame('teams'), nfl, seed);
  const names = [];
  let striped = 0;
  for (let n = 0; n < 20; n++) {
    names.push(current(mirror).prompt.text);
    if (fake.html.includes('<div class="jersey"')) striped++;
    const key = current(mirror).answer.key;
    mirror = answer(mirror, key, 100);
    fake.answerButtons.find((b) => b.dataset.key === key).click();
    await sleep(450);
  }
  const short = names.filter((t) => t.length <= 7);
  const long = names.filter((t) => t.length >= 10);
  assert.ok(short.length > 0, `saw a short name (${short[0] ?? 'none'})`);
  assert.ok(long.length > 0, `saw a long name (${long[0] ?? 'none'})`);
  assert.equal(striped, names.length, 'every question shows the stripe');
});

test('a 0/32 is not saved as a best, but it still counts as played and drops the NEW sticker', () => {
  const stickers = (html) => (html.match(/class="sticker"/g) ?? []).length;
  const before = fakeApp();
  renderHome(ctxFor(before).ctx);
  const fresh = stickers(before.html);
  assert.equal(saveResult('nfl', 'cities', { score: 0, timeMs: 5000 }), false);
  assert.equal(bestFor('nfl', 'cities'), null, 'nothing was stored as a best');
  markPlayed('nfl', 'cities');
  const after = fakeApp();
  renderHome(ctxFor(after).ctx);
  assert.equal(stickers(after.html), fresh - 1, 'the played game lost its NEW sticker');
  assert.equal(saveResult('nfl', 'cities', { score: 5, timeMs: 5000 }), true);
  assert.deepEqual(bestFor('nfl', 'cities'), { score: 5, timeMs: 5000 });
});

test('the load-error screen retries', () => {
  const button = elementStub();
  const app = {
    html: '',
    set innerHTML(v) {
      this.html = v;
    },
    get innerHTML() {
      return this.html;
    },
    querySelector: () => button,
  };
  let retried = false;
  renderLoadError(app, () => {
    retried = true;
  });
  assert.match(app.html, /Try again/, 'the retry button is in the error screen');
  button.click();
  assert.equal(retried, true, 'clicking it calls the retry');
});

test('a perfect run lights the gold medal, then the gold screen', async () => {
  const fake = fakeApp();
  const { ctx } = ctxFor(fake);
  const game = findGame('teams');
  startRun(ctx, game);
  const drive = driver(fake, game);
  await drive.correct(21);
  assert.deepEqual(fillsIn(fake.html), [0.65625], 'score 21 fills the bar past silver');
  assert.ok(fake.pins[1].classes.includes('got'), 'silver lights at 21');
  assert.ok(fake.pins[1].classes.includes('pulse'), 'silver pulses at 21');
  await drive.correct(10);
  assert.deepEqual(fillsIn(fake.html), [0.96875], 'score 31 fills the bar almost all the way');
  await drive.correct(1);
  // The run is over, so the markup is the gold screen; the stubs keep what celebrate() set.
  // Gold never lights on the bar itself: reaching 32 ends the run and the gold screen is
  // the celebration, as before.
  assert.equal(fake.fill.style.transform, 'scaleX(1)', 'celebrate fills the bar at 32');
  assert.ok(!fake.pins[2].classes.includes('got'), 'gold stays dim on the bar');
  assert.ok(!fake.pins[2].classes.includes('pulse'), 'gold does not pulse mid-run');
  await sleep(150);
  assert.match(fake.html, /is-gold/, 'the gold screen follows');
  assert.match(fake.html, /class="gold-screen"/, 'the gold screen keeps its own scoped class');
});

// The finder on a minimal root: markup as a string, with its options and buttons clickable.
async function finderScreen() {
  globalThis.location = { hash: '#play' };
  globalThis.fetch = async () => ({ ok: true, json: async () => read('leagues/nfl/finder.json') });
  let html = '';
  let nodes = new Map();
  const node = (key, dataset) => {
    if (!nodes.has(key)) nodes.set(key, Object.assign(elementStub(), { dataset }));
    return nodes.get(key);
  };
  const app = {
    get innerHTML() { return html; },
    set innerHTML(v) { html = v; nodes = new Map(); },
    querySelector: (sel) => {
      const act = /^\[data-act="(.+)"\]$/.exec(sel)?.[1];
      return act && !html.includes(`data-act="${act}"`) ? null : node(sel, {});
    },
    querySelectorAll: (sel) =>
      sel === '.finder-option' ? [...html.matchAll(/data-option="([^"]+)"/g)].map((m) => node(m[1], { option: m[1] })) : [],
  };
  let onScreen = true;
  const ctx = { app, root: 'http://x/', league: nfl, urlFor: () => '/nfl/', navigate: () => {}, live: () => onScreen };
  await startFinder(ctx, findGame('find-your-team'));
  const pick = () => app.querySelectorAll('.finder-option')[0].click();
  return { app, pick, leave: () => { onScreen = false; app.innerHTML = 'home'; } };
}

test('finder: leaving right after an answer, or during the suspense, never draws over the next screen', async () => {
  const early = await finderScreen();
  early.pick();
  early.leave();
  await sleep(2000);
  assert.equal(early.app.innerHTML, 'home');

  store.clear();
  const late = await finderScreen();
  for (let i = 0; i < 10; i++) {
    late.pick();
    await sleep(220);
  }
  assert.match(late.app.innerHTML, /finder-suspense/);
  late.leave();
  await sleep(2000);
  assert.equal(late.app.innerHTML, 'home');
  assert.equal(store.get('superfan:match:nfl'), undefined, 'a result never shown is not saved');
});

test('finder: Back tapped right after an answer goes back, not forward', async () => {
  const { app, pick } = await finderScreen();
  pick();
  await sleep(220);
  assert.match(app.innerHTML, />2\/10</);
  pick();
  app.querySelector('[data-act="back"]').click();
  await sleep(2000);
  assert.match(app.innerHTML, />1\/10</);
});

test('the wordmark goes one level up: the league home to the start page, a landing screen to the league home', async () => {
  const { topBar } = await import('../js/ui/chrome.js');
  const ctx = { league: nfl, urlFor: (id) => (id ? `/${id}/` : '/') };
  assert.match(topBar(ctx, null), /class="wordmark" href="\/"/);
  assert.match(topBar(ctx), /class="wordmark" href="\/nfl\/"/);
});

test('a league with only the finder: the home is the banner alone, the landing links home', async () => {
  const league = { ...nfl, games: ['find-your-team'] };
  const home = fakeApp();
  renderHome({ ...ctxFor(home).ctx, league });
  assert.match(home.html, /finder-banner/);
  assert.doesNotMatch(home.html, /class="tiles"|section-label/);
  const landing = { innerHTML: '', querySelector: () => elementStub(), querySelectorAll: () => [] };
  globalThis.location = { hash: '' };
  globalThis.fetch = async () => ({ ok: true, json: async () => read('leagues/nfl/finder.json') });
  await startFinder({ ...ctxFor(home).ctx, league, app: landing, live: () => true }, findGame('find-your-team'));
  assert.match(landing.innerHTML, /data-nav>Home</);
  assert.doesNotMatch(landing.innerHTML, /See all challenges/);
});
