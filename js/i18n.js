import en from '../i18n/en.js';
import pt from '../i18n/pt.js';
import { load, save } from './storage.js';

const strings = { en, pt };

function deviceLanguage() {
  return (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

const savedLang = load('lang');
let current = strings[savedLang] ? savedLang : deviceLanguage();

export function lang() {
  return current;
}

export function t() {
  return strings[current];
}

function applyLang() {
  document.documentElement.lang = current === 'pt' ? 'pt-BR' : 'en';
}

// A division as shown in the current language: the direction word is translated when the language has
// one ("AFC East" → "AFC Leste"); the data keeps the official English name.
export function divisionName(name) {
  const directions = strings[current].directions ?? {};
  const words = name.split(' ');
  const last = words[words.length - 1];
  return directions[last] ? [...words.slice(0, -1), directions[last]].join(' ') : name;
}

// The words that depend on the league's sport ("futebol americano").
export function sportText(league) {
  return strings[current].sports[league.sport];
}

// A game's short name and challenge title. A league may name a game its own way (in the MLB, Conferences are
// "Leagues"): `leagues.<league id>.games` / `.gameTitles` in the language file override the defaults.
export function gameName(league, gameId) {
  return strings[current].leagues?.[league.id]?.games?.[gameId] ?? strings[current].games[gameId];
}

export function gameTitle(league, gameId) {
  return strings[current].leagues?.[league.id]?.gameTitles?.[gameId] ?? strings[current].gameTitles[gameId];
}

export function gameDescription(league, gameId) {
  return strings[current].leagues?.[league.id]?.gameDescriptions?.[gameId] ?? strings[current].gameDescriptions[gameId];
}

// Who should you root for? words for a league: the shared chrome (title, banner, fit labels)
// plus the league's own questions, profiles and share text (`leagues.<league id>.finder`).
// A league whose finder has no fanbase nickname simply has no `fanbase` string, and the
// result card and share image leave that line out. `langStrings` is for tests, which read
// a language file directly instead of the current language.
export function finderText(league, langStrings = strings[current]) {
  return { ...langStrings.finder, ...langStrings.leagues?.[league.id]?.finder };
}

// A conference as shown on a board's label: its name in the league's own words ("Liga Americana"), or its code.
export function conferenceName(league, code) {
  return strings[current].leagues?.[league.id]?.conferences?.[code] ?? code;
}

// Only a choice made with the toggle is saved; otherwise the game keeps following the device language.
export function setLang(code) {
  current = code;
  save('lang', code);
  applyLang();
}

applyLang();
