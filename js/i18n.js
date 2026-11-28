import en from '../i18n/en.js';
import pt from '../i18n/pt.js';
import { load, save } from './storage.js';

const strings = { en, pt };

function deviceLanguage() {
  return (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

let current = strings[load('lang')] ? load('lang') : deviceLanguage();

export function lang() {
  return current;
}

export function t() {
  return strings[current];
}

export function setLang(code) {
  current = code;
  save('lang', code);
  document.documentElement.lang = code === 'pt' ? 'pt-BR' : 'en';
}

setLang(current);
