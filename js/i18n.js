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

// Only a choice made with the toggle is saved; otherwise the game keeps following the device language.
export function setLang(code) {
  current = code;
  save('lang', code);
  applyLang();
}

applyLang();
