const SUPPORTED = ['en', 'ru', 'uk'];
const FALLBACK = 'en';
const STORAGE_KEY = 'bundle-crawler:lang';

// Built-in English fallback so the UI never displays raw keys if locale fetch fails.
const BUILTIN_EN = {
  'page.title': 'Bundle IDs Parser',
  'lang.label': 'Language',
  'theme.toDark': 'Switch to dark theme',
  'theme.toLight': 'Switch to light theme',
  'actions.parse': 'Extract',
  'actions.parseTitle': 'Extract IDs (Ctrl/Cmd + Enter)',
  'actions.detect': 'Detect',
  'actions.detectTitle': 'Detect store sources in HTML',
  'actions.paste': 'Paste',
  'actions.pasteTitle': 'Paste HTML from clipboard',
  'actions.upload': 'File',
  'actions.uploadTitle': 'Load local .html, .htm, or .txt file',
  'actions.clear': 'Clear',
  'actions.clearTitle': 'Clear HTML input and results',
  'actions.autoParse': 'Auto',
  'actions.autoParseTitle': 'Extract automatically while typing',
  'samples.label': 'Sample:',
  'samples.gp': 'GP',
  'samples.gpTitle': 'Load Google Play sample HTML',
  'samples.as': 'iOS',
  'samples.asTitle': 'Load App Store sample HTML',
  'input.heading': 'HTML',
  'input.placeholder': 'Paste store page HTML or drop a .html / .htm / .txt file here…',
  'input.dropHint': 'Drop HTML file to load',
  'input.footerHint': 'Drop .html, .htm, .txt (max 10 MB)',
  'input.charCount': '{count} chars',
  'results.gpTitle': 'Google Play',
  'results.asTitle': 'App Store',
  'results.copy': 'Copy',
  'results.copyGpTitle': 'Copy visible Google Play bundle IDs',
  'results.copyAsTitle': 'Copy visible App Store App IDs',
  'results.download': 'Save',
  'results.downloadGpTitle': 'Save visible Google Play bundle IDs',
  'results.downloadAsTitle': 'Save visible App Store App IDs',
  'results.filterPlaceholder': 'Filter…',
  'results.filterGpAria': 'Filter Google Play bundle IDs',
  'results.filterAsAria': 'Filter App Store App IDs',
  'results.metaIdle': '—',
  'results.meta': 'Matches: {all} · Unique: {uniq}',
  'results.metaFiltered': 'Showing {shown} of {total}',
  'results.emptyIdleGp': 'Package names (com.example.app) appear here.',
  'results.emptyIdleAs': 'Numeric App IDs (123456789) appear here.',
  'results.emptyParsed': 'Nothing found in this HTML.',
  'results.emptyFiltered': 'No matches for “{query}”.',
  'sort.label': 'Sort',
  'sort.found': 'As found',
  'sort.az': 'A–Z',
  'sort.za': 'Z–A',
  'export.label': 'Format',
  'export.aria': 'Export format',
  'status.ready': 'Ready. Paste HTML or drop a file.',
  'status.empty': 'Paste HTML first.',
  'status.detected': 'Extracted {total} unique IDs ({sources}).',
  'status.noSources': 'No store links recognized (IDs found: {total}).',
  'status.lowGP': 'Extracted {total} IDs. Google Play lazy-loads lists — scroll to bottom before copying HTML.',
  'status.dirty': 'HTML changed — press Extract or Ctrl+Enter.',
  'status.autoOff': 'Auto-extract off. Press Extract to update.',
  'status.detectEmpty': 'HTML is empty.',
  'status.detectedAs': 'Detected: {sources}.',
  'status.detectUnknown': 'No Google Play or App Store signature detected.',
  'status.copied': 'Copied {count} {source} IDs.',
  'status.copyFail': 'Clipboard unavailable — select and copy manually.',
  'status.listEmpty': '{source} list is empty.',
  'status.downloaded': 'Saved {file}.',
  'status.pasteOk': 'Pasted from clipboard.',
  'status.pasteFail': 'Clipboard access blocked — paste with Ctrl+V.',
  'status.fileLoaded': 'Loaded {name}.',
  'status.fileBadType': 'Only .html, .htm, or .txt files are supported.',
  'status.fileTooLarge': 'File exceeds the 10 MB limit.',
  'status.fileReadFail': 'Could not read file.',
  'status.sampleLoaded': 'Loaded {name} sample ({total} IDs).',
  'status.cleared': 'Cleared.',
  'footer.local': 'Local only',
  'footer.notes': 'Notes',
  'notes.patternsTitle': 'Supported URL patterns',
  'notes.patternsBody': 'Google Play: /store/apps/details?id=… · App Store: /app/…/id123…, apps/itunes.apple.com, itms-apps://',
  'notes.iosTitle': 'Why numeric App Store IDs?',
  'notes.iosBody': 'Public App Store HTML exposes only the numeric App ID, never the iOS bundle ID (com.example.app).',
  'notes.tipsTitle': 'Tips & privacy',
  'notes.tipsBody': 'Scroll Google Play pages to the bottom before copying HTML (lazy loading). Everything runs locally in this tab.',
  'source.gp': 'Google Play',
  'source.as': 'App Store',
};

let currentLang = FALLBACK;
let dict = BUILTIN_EN;
let fallbackDict = BUILTIN_EN;
const cache = new Map();

export function getLang() {
  return currentLang;
}

function detectInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
  } catch {
    // Storage unavailable; fall back to default.
  }
  return FALLBACK;
}

async function fetchDict(lang) {
  if (cache.has(lang)) return cache.get(lang);
  const res = await fetch(`./locales/${lang}.json`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Locale ${lang} failed: ${res.status}`);
  const data = await res.json();
  cache.set(lang, data);
  return data;
}

export async function loadLocale(lang) {
  if (!SUPPORTED.includes(lang)) lang = FALLBACK;
  try {
    dict = await fetchDict(lang);
  } catch {
    dict = BUILTIN_EN;
  }
  if (lang !== FALLBACK) {
    try {
      fallbackDict = await fetchDict(FALLBACK);
    } catch {
      fallbackDict = BUILTIN_EN;
    }
  } else {
    fallbackDict = dict;
  }
  currentLang = lang;
  return dict;
}

export function t(key, vars = {}) {
  let s = dict[key] ?? fallbackDict[key] ?? BUILTIN_EN[key] ?? key;
  for (const [name, value] of Object.entries(vars)) {
    s = s.replaceAll(`{${name}}`, String(value));
  }
  return s;
}

export function applyI18n() {
  document.documentElement.lang = currentLang;
  document.title = t('page.title');
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
}

export async function setLang(lang) {
  await loadLocale(lang);
  try {
    localStorage.setItem(STORAGE_KEY, currentLang);
  } catch {
    // Non-fatal.
  }
  applyI18n();
  return currentLang;
}

export async function initI18n() {
  await loadLocale(detectInitialLang());
  try {
    if (localStorage.getItem(STORAGE_KEY) !== currentLang) {
      localStorage.setItem(STORAGE_KEY, currentLang);
    }
  } catch {
    // Non-fatal.
  }
  applyI18n();
  return currentLang;
}
