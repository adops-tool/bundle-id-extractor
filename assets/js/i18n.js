/**
 * i18n — locale loading and translation.
 *
 * All UI strings live as JSON bundles in `locales/` (see `locales/README.md`).
 * This module handles:
 *  - resolving a requested language code to a supported one (including `zh-CN` / region fallbacks),
 *  - lazy `fetch` with in-memory cache,
 *  - persistence via `localStorage`,
 *  - browser language auto-detection,
 *  - `t()` interpolation and `applyI18n()` DOM hydration.
 */

// Supported locale codes — must match files in `locales/*.json`.
// Keep `en` as FALLBACK; order here defines the default sort for UI selectors.
export const SUPPORTED = [
  'cs',
  'de',
  'en',
  'es',
  'fr',
  'ja',
  'kk',
  'nl',
  'pl',
  'pt',
  'ru',
  'sv',
  'uk',
  'zh-CN',
];

export const FALLBACK = 'en';
export const STORAGE_KEY = 'bundle-crawler:lang';

// Human-readable metadata for each locale. Used to build language selectors
// and for documentation. `native` is the self-name shown in the UI.
export const LANGUAGES = {
  'cs': { name: 'Czech', native: 'Čeština', flag: '🇨🇿' },
  'de': { name: 'German', native: 'Deutsch', flag: '🇩🇪' },
  'en': { name: 'English', native: 'English', flag: '🇬🇧' },
  'es': { name: 'Spanish', native: 'Español', flag: '🇪🇸' },
  'fr': { name: 'French', native: 'Français', flag: '🇫🇷' },
  'ja': { name: 'Japanese', native: '日本語', flag: '🇯🇵' },
  'kk': { name: 'Kazakh', native: 'Қазақша', flag: '🇰🇿' },
  'nl': { name: 'Dutch', native: 'Nederlands', flag: '🇳🇱' },
  'pl': { name: 'Polish', native: 'Polski', flag: '🇵🇱' },
  'pt': { name: 'Portuguese', native: 'Português', flag: '🇵🇹' },
  'ru': { name: 'Russian', native: 'Русский', flag: '🇷🇺' },
  'sv': { name: 'Swedish', native: 'Svenska', flag: '🇸🇪' },
  'uk': { name: 'Ukrainian', native: 'Українська', flag: '🇺🇦' },
  'zh-CN': { name: 'Chinese (Simplified)', native: '中文', flag: '🇨🇳' },
};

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

export function getSupportedLanguages() {
  return [...SUPPORTED];
}

export function getLanguageMeta(code) {
  return LANGUAGES[code] || null;
}

/**
 * Normalize a language tag (e.g. "en-US" -> "en", "zh-CN" -> "zh-CN", "PT_br" -> "pt").
 * Handles region codes, underscores, and case differences.
 */
export function normalizeLang(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace('_', '-');
  // Exact match first (important for zh-CN)
  if (SUPPORTED.includes(cleaned)) return cleaned;
  const lower = cleaned.toLowerCase();
  const exactLower = SUPPORTED.find((c) => c.toLowerCase() === lower);
  if (exactLower) return exactLower;
  // Fallback to base language (e.g. "en-US" -> "en", "pt-BR" -> "pt")
  const base = lower.split('-')[0];
  const baseMatch = SUPPORTED.find((c) => c.toLowerCase() === base);
  if (baseMatch) return baseMatch;
  return '';
}

/**
 * Resolve any input to a supported language code, or FALLBACK.
 */
export function resolveLang(input) {
  const normalized = normalizeLang(input);
  if (normalized && SUPPORTED.includes(normalized)) return normalized;
  return FALLBACK;
}

function detectNavigatorLang() {
  try {
    const langs = [];
    if (Array.isArray(navigator.languages)) langs.push(...navigator.languages);
    if (navigator.language) langs.push(navigator.language);
    for (const l of langs) {
      const resolved = normalizeLang(l);
      if (resolved && SUPPORTED.includes(resolved)) return resolved;
    }
    // Try base language fallback for navigator langs
    for (const l of langs) {
      const base = String(l).split(/[-_]/)[0].toLowerCase();
      const match = SUPPORTED.find((c) => c.toLowerCase() === base);
      if (match) return match;
    }
  } catch {
    // Ignore.
  }
  return '';
}

function detectInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
    // Also handle legacy saved values that need normalization (e.g. "zh_cn")
    if (saved) {
      const normalized = normalizeLang(saved);
      if (normalized && SUPPORTED.includes(normalized)) return normalized;
    }
  } catch {
    // Storage unavailable; fall back to navigator/default.
  }
  const nav = detectNavigatorLang();
  if (nav) return nav;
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
  const resolved = resolveLang(lang);
  try {
    dict = await fetchDict(resolved);
  } catch {
    dict = BUILTIN_EN;
  }
  if (resolved !== FALLBACK) {
    try {
      fallbackDict = await fetchDict(FALLBACK);
    } catch {
      fallbackDict = BUILTIN_EN;
    }
  } else {
    fallbackDict = dict;
  }
  currentLang = resolved;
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
