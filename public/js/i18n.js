/* ═══════════════════════════════════════════════════════════════
   XPRESSGLOBE LOGISTICS — i18n Engine
═══════════════════════════════════════════════════════════════ */

'use strict';

const I18N_SUPPORTED = ['en', 'es', 'fr', 'de'];
const I18N_STORAGE_KEY = 'xg_lang';
const I18N_CACHE = {};

const i18nGetPath = (obj, path) =>
  path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);

const i18nDetectDefault = () => {
  const stored = localStorage.getItem(I18N_STORAGE_KEY);
  if (stored && I18N_SUPPORTED.includes(stored)) return stored;
  const browserLang = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return I18N_SUPPORTED.includes(browserLang) ? browserLang : 'en';
};

const i18nLoadDict = async (lang) => {
  if (I18N_CACHE[lang]) return I18N_CACHE[lang];
  const res = await fetch(`/i18n/${lang}.json`);
  const dict = await res.json();
  I18N_CACHE[lang] = dict;
  return dict;
};

let i18nCurrentDict = null;

// Global translate helper — used by main.js for JS-generated strings.
window.t = (key, fallback) => {
  const val = i18nCurrentDict ? i18nGetPath(i18nCurrentDict, key) : undefined;
  return val !== undefined ? val : (fallback !== undefined ? fallback : key);
};

const i18nApplyToDom = (dict) => {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const val = i18nGetPath(dict, el.dataset.i18n);
    if (val !== undefined) el.textContent = val;
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const val = i18nGetPath(dict, el.dataset.i18nHtml);
    if (val !== undefined) el.innerHTML = val;
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const val = i18nGetPath(dict, el.dataset.i18nPlaceholder);
    if (val !== undefined) el.setAttribute('placeholder', val);
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
    const val = i18nGetPath(dict, el.dataset.i18nAriaLabel);
    if (val !== undefined) el.setAttribute('aria-label', val);
  });
};

const i18nSetLanguage = async (lang) => {
  if (!I18N_SUPPORTED.includes(lang)) lang = 'en';
  const dict = await i18nLoadDict(lang);
  i18nCurrentDict = dict;
  document.documentElement.setAttribute('lang', lang);
  i18nApplyToDom(dict);
  if (dict.meta && dict.meta.title) document.title = dict.meta.title;
  const descTag = document.querySelector('meta[name="description"]');
  if (descTag && dict.meta && dict.meta.description) descTag.setAttribute('content', dict.meta.description);
  localStorage.setItem(I18N_STORAGE_KEY, lang);
  const select = document.getElementById('langSelect');
  if (select) select.value = lang;
  document.dispatchEvent(new CustomEvent('i18n:changed', { detail: { lang } }));
};

document.addEventListener('DOMContentLoaded', () => {
  const initialLang = i18nDetectDefault();
  i18nSetLanguage(initialLang);

  const select = document.getElementById('langSelect');
  if (select) {
    select.value = initialLang;
    select.addEventListener('change', () => i18nSetLanguage(select.value));
  }
});
