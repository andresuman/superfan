import { esc } from './dom.js';

// A team's logo, or a circle in its colors with its id when there is no file or it fails to load.
export function teamLogo(ctx, team, className = '') {
  const fallback = `<span class="logo-fallback ${className}" style="background:${team.colors[0]}">${esc(team.id.toUpperCase())}</span>`;
  if (!team.logo) return fallback;
  const src = logoUrl(ctx, team);
  // logoScale evens out how big logos look: a wide logo (Jets, Seahawks) fills less of its square than a round one.
  const scale = team.logoScale ? ` style="scale:${team.logoScale}"` : '';
  return `<img class="logo ${className}" src="${src}" alt=""${scale} data-fallback="${esc(fallback)}">`;
}

export function logoUrl(ctx, team) {
  return new URL(`assets/logos/${ctx.league.id}/${team.logo}`, ctx.root).href;
}

// Loads a logo ahead of time, so the next question's logo is ready when it appears.
export function preloadLogo(ctx, team) {
  if (team?.logo) new Image().src = logoUrl(ctx, team);
}

// Swaps a logo that fails to load for its fallback circle.
export function wireLogos(root) {
  root.querySelectorAll('img[data-fallback]').forEach((img) =>
    img.addEventListener('error', () => {
      img.outerHTML = img.dataset.fallback;
    }),
  );
}
