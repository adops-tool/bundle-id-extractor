import { $, filterIds, sortIds } from './utils.js';
import { t } from './i18n.js';

const THEME_KEY = 'bundle-crawler:theme';

const state = {
  gp: { allCount: 0, uniq: [] },
  as: { allCount: 0, uniq: [] },
  hasParsed: false,
};

let toastTimer = null;

export function setStatus(msg, kind = '') {
  const el = $('status');
  if (!el) return;
  el.className = 'status-text' + (kind ? ` is-${kind}` : '');
  el.textContent = msg;

  const dot = $('statusDot');
  if (dot) {
    dot.className = 'status-dot' + (kind ? ` is-${kind}` : '');
  }
}

export function showToast(msg) {
  const toast = $('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2200);
}

export function updateCharCount() {
  const ta = $('htmlPaste');
  const el = $('charCount');
  if (!ta || !el) return;
  el.textContent = t('input.charCount', { count: ta.value.length.toLocaleString() });
}

export function getVisibleIds(kind) {
  const filterEl = $(`${kind}Filter`);
  const sortEl = $(`${kind}Sort`);
  const query = filterEl ? filterEl.value : '';
  const mode = sortEl ? sortEl.value : 'found';
  return sortIds(filterIds(state[kind].uniq, query), mode);
}

export function getVisibleText(kind) {
  return getVisibleIds(kind).join('\n');
}

export function applyView(kind) {
  const outEl = $(`${kind}Out`);
  const emptyEl = $(`${kind}Empty`);
  const countEl = $(`${kind}Count`);
  const metaEl = $(`${kind}Meta`);
  const filterEl = $(`${kind}Filter`);
  const copyBtn = $(`${kind}Copy`);
  const downloadBtn = $(`${kind}Download`);
  if (!outEl || !countEl || !metaEl) return;

  const { allCount, uniq } = state[kind];
  const query = filterEl ? filterEl.value.trim() : '';
  const visible = getVisibleIds(kind);

  countEl.textContent = visible.length.toLocaleString();
  countEl.classList.toggle('has-items', visible.length > 0);
  outEl.textContent = visible.join('\n');
  outEl.hidden = visible.length === 0;

  if (emptyEl) {
    emptyEl.hidden = visible.length > 0;
    if (visible.length === 0) {
      if (!state.hasParsed) {
        emptyEl.textContent = t(kind === 'gp' ? 'results.emptyIdleGp' : 'results.emptyIdleAs');
      } else if (query && uniq.length > 0) {
        const shortQuery = query.length > 36 ? `${query.slice(0, 36)}…` : query;
        emptyEl.textContent = t('results.emptyFiltered', { query: shortQuery });
      } else {
        emptyEl.textContent = t('results.emptyParsed');
      }
    }
  }

  if (!state.hasParsed) {
    metaEl.textContent = t('results.metaIdle');
  } else if (query) {
    metaEl.textContent = t('results.metaFiltered', {
      shown: visible.length.toLocaleString(),
      total: uniq.length.toLocaleString(),
    });
  } else {
    metaEl.textContent = t('results.meta', {
      all: allCount.toLocaleString(),
      uniq: uniq.length.toLocaleString(),
    });
  }

  if (copyBtn) copyBtn.classList.toggle('is-muted', visible.length === 0);
  if (downloadBtn) downloadBtn.classList.toggle('is-muted', visible.length === 0);
}

export function renderResults(results) {
  state.gp = results.gp;
  state.as = results.as;
  state.hasParsed = true;
  applyView('gp');
  applyView('as');
}

export function clearResults() {
  state.gp = { allCount: 0, uniq: [] };
  state.as = { allCount: 0, uniq: [] };
  state.hasParsed = false;
  for (const kind of ['gp', 'as']) {
    const filterEl = $(`${kind}Filter`);
    const sortEl = $(`${kind}Sort`);
    if (filterEl) filterEl.value = '';
    if (sortEl) sortEl.value = 'found';
  }
  applyView('gp');
  applyView('as');
}

export function syncThemeControl() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  const btn = $('themeToggle');
  const icon = $('themeIcon');
  const label = t(isDark ? 'theme.toLight' : 'theme.toDark');
  if (btn) {
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', String(isDark));
    btn.title = label;
  }
  if (icon) {
    icon.textContent = isDark ? '☀' : '☾';
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#111317' : '#f4f5f7');
  }
}

export function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    saved = null;
  }
  const prefersDark = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const theme = saved === 'dark' || saved === 'light' ? saved : prefersDark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  syncThemeControl();
}

export function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Non-fatal.
  }
  syncThemeControl();
}

export function toggleNotes() {
  const drawer = $('notesDrawer');
  const btn = $('btnNotes');
  if (!drawer || !btn) return;
  const open = drawer.hidden;
  drawer.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
}
