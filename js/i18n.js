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

// Only a choice made with the toggle is saved; otherwise the game keeps following the device language.
export function setLang(code) {
  current = code;
  save('lang', code);
  applyLang();
}

applyLang();
