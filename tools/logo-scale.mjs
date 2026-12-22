// Works out each team's logoScale: logo files are squares, and a wide logo (Jets, Seahawks) fills less of its square
// than a round one, so it looks smaller. The scale enlarges it by the square root of how much less of the square
// its visible part (the box around its non-transparent pixels) covers than 80%, up to 1.3; under 1.05 it is left out.
// Run after adding or replacing a logo: node tools/logo-scale.mjs <league> (prints the values) or with --write
// (updates leagues/<league>/teams.json). Needs Playwright with Chromium (a development tool only).

import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const league = process.argv.slice(2).find((a) => !a.startsWith('--')) ;
if (!league) throw new Error('Say which league: node tools/logo-scale.mjs <league> [--write]');
const write = process.argv.includes('--write');
const root = new URL('../', import.meta.url);
const teamsFile = new URL(`leagues/${league}/teams.json`, root);
const teams = JSON.parse(readFileSync(teamsFile, 'utf8'));

const REFERENCE = 0.8;
const MAX = 1.3;
const MIN = 1.05;

const browser = await chromium.launch();
const page = await browser.newPage();
const scales = {};
for (const team of teams.filter((t) => t.logo)) {
  const data = readFileSync(new URL(`assets/logos/${league}/${team.logo}`, root)).toString('base64');
  // The visible part: the box around the pixels that are not (almost) transparent, as a share of the square.
  const share = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    const g = canvas.getContext('2d');
    g.drawImage(img, 0, 0);
    const { data } = g.getImageData(0, 0, img.width, img.height);
    let [x0, y0, x1, y1] = [img.width, img.height, -1, -1];
    for (let y = 0; y < img.height; y++)
      for (let x = 0; x < img.width; x++)
        if (data[(y * img.width + x) * 4 + 3] > 20) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    return ((x1 - x0 + 1) * (y1 - y0 + 1)) / (img.width * img.height);
  }, `data:image/png;base64,${data}`);
  const scale = Math.min(MAX, Math.sqrt(REFERENCE / share));
  if (scale >= MIN) scales[team.id] = Math.round(scale * 100) / 100;
}
await browser.close();

console.log(JSON.stringify(scales));
if (write) {
  // Each team is one line in teams.json; only its logoScale changes, so the file keeps its layout.
  const lines = readFileSync(teamsFile, 'utf8')
    .split('\n')
    .map((line) => {
      const id = /^\s*\{"id": "([^"]+)"/.exec(line)?.[1];
      if (!id) return line;
      const clean = line.replace(/, "logoScale": [\d.]+/, '');
      return id in scales ? clean.replace(/("logo": "[^"]+")/, `$1, "logoScale": ${scales[id]}`) : clean;
    });
  writeFileSync(teamsFile, lines.join('\n'));
  console.log(`updated leagues/${league}/teams.json`);
}
