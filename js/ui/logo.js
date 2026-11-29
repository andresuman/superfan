import { esc } from './dom.js';

// A team's logo, or a circle in its colors with its id when there is no file or it fails to load.
export function teamLogo(ctx, team, className = '') {
  const fallback = `<span class="logo-fallback ${className}" style="background:${team.colors[0]}">${esc(team.id.toUpperCase())}</span>`;
  if (!team.logo) return fallback;
  const src = new URL(`assets/logos/${ctx.league.id}/${team.logo}`, ctx.root).href;
  return `<img class="logo ${className}" src="${src}" alt="" data-fallback="${esc(fallback)}">`;
}

// Swaps a logo that fails to load for its fallback circle.
export function wireLogos(root) {
  root.querySelectorAll('img[data-fallback]').forEach((img) =>
    img.addEventListener('error', () => {
      img.outerHTML = img.dataset.fallback;
    }),
  );
}
