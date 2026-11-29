import { $, debounce, copyText, downloadText, formatExport } from './utils.js';
import { parseAll, detectSources } from './parser.js';
import { initI18n, setLang, getLang, t } from './i18n.js';
import {
  setStatus,
  showToast,
  updateCharCount,
  renderResults,
  clearResults,
  applyView,
  getVisibleIds,
  getVisibleText,
  initTheme,
  toggleTheme,
  syncThemeControl,
  toggleNotes,
} from './ui.js';
import { SAMPLE_GP, SAMPLE_AS } from './samples.js';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXT = new Set(['html', 'htm', 'txt']);

function parse({ silentSampleLabel = null } = {}) {
  const html = $('htmlPaste').value || '';
  if (!html.trim()) {
    clearResults();
    setStatus(t('status.empty'), 'warn');
    return;
  }

  const { gp, as, sources } = parseAll(html);
  renderResults({ gp, as });

  const total = gp.uniq.length + as.uniq.length;

  if (silentSampleLabel) {
    setStatus(t('status.sampleLoaded', { name: silentSampleLabel, total: total.toLocaleString() }), 'ok');
    return;
  }

  if (!sources.hasGP && !sources.hasAS) {
    setStatus(t('status.noSources', { total: total.toLocaleString() }), 'warn');
    return;
  }

  // Extra hint if GP count is low: Google Play lists load lazily as you scroll.
  if (sources.hasGP && gp.uniq.length > 0 && gp.uniq.length <= 15) {
    setStatus(t('status.lowGP', { total: total.toLocaleString() }), 'warn');
    return;
  }

  const parts = [];
  if (sources.hasGP) parts.push(t('source.gp'));
  if (sources.hasAS) parts.push(t('source.as'));
  setStatus(t('status.detected', { total: total.toLocaleString(), sources: parts.join(' + ') }), 'ok');
}

function detect() {
  const html = $('htmlPaste').value || '';
  if (!html.trim()) {
    setStatus(t('status.detectEmpty'), 'warn');
    return;
  }
  const det = detectSources(html);
  const parts = [];
  if (det.hasGP) parts.push(t('source.gp'));
  if (det.hasAS) parts.push(t('source.as'));
  setStatus(
    parts.length ? t('status.detectedAs', { sources: parts.join(' + ') }) : t('status.detectUnknown'),
    parts.length ? 'ok' : 'warn',
  );
}

function clearAll(debouncedParse) {
  debouncedParse.cancel();
  $('htmlPaste').value = '';
  const fileInput = $('fileInput');
  if (fileInput) fileInput.value = '';
  clearResults();
  updateCharCount();
  setStatus(t('status.cleared'), '');
  $('htmlPaste').focus();
}

function bindExport(kind, copyBtnId, downloadBtnId, baseName, sourceKey) {
  $(copyBtnId).addEventListener('click', async () => {
    const ids = getVisibleIds(kind);
    if (!ids.length) {
      setStatus(t('status.listEmpty', { source: t(sourceKey) }), 'warn');
      return;
    }
    const ok = await copyText(getVisibleText(kind));
    if (ok) {
      const msg = t('status.copied', { count: ids.length.toLocaleString(), source: t(sourceKey) });
      setStatus(msg, 'ok');
      showToast(msg);
    } else {
      setStatus(t('status.copyFail'), 'warn');
    }
  });

  $(downloadBtnId).addEventListener('click', () => {
    const ids = getVisibleIds(kind);
    if (!ids.length) {
      setStatus(t('status.listEmpty', { source: t(sourceKey) }), 'warn');
      return;
    }
    const format = $('exportFormat').value;
    const filename = `${baseName}.${format}`;
    if (downloadText(formatExport(ids, format), filename)) {
      const msg = t('status.downloaded', { file: filename });
      setStatus(msg, 'ok');
      showToast(msg);
    }
  });
}

async function pasteFromClipboard() {
  try {
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      throw new Error('Clipboard unavailable');
    }
    const text = await navigator.clipboard.readText();
    if (!text) {
      setStatus(t('status.pasteFail'), 'warn');
      return;
    }
    $('htmlPaste').value = text;
    updateCharCount();
    if ($('autoParse').checked) {
      parse();
    } else {
      setStatus(t('status.pasteOk'), 'ok');
    }
  } catch {
    setStatus(t('status.pasteFail'), 'warn');
  }
}

async function readLocalFile(file) {
  if (typeof file.text === 'function') return file.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('File read error'));
    reader.readAsText(file);
  });
}

async function loadFile(file) {
  if (!file) return;
  if (file.size > MAX_FILE_BYTES) {
    setStatus(t('status.fileTooLarge'), 'err');
    return;
  }
  const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
  if (ext && !ALLOWED_EXT.has(ext)) {
    setStatus(t('status.fileBadType'), 'err');
    return;
  }
  try {
    const content = await readLocalFile(file);
    $('htmlPaste').value = content;
    updateCharCount();
    if ($('autoParse').checked) {
      parse();
    } else {
      setStatus(t('status.fileLoaded', { name: file.name }), 'ok');
    }
  } catch {
    setStatus(t('status.fileReadFail'), 'err');
  }
}

function loadSample(html, sourceKey) {
  $('htmlPaste').value = html;
  updateCharCount();
  parse({ silentSampleLabel: t(sourceKey) });
}

function bindDragAndDrop() {
  const dropzone = $('dropzone');
  const overlay = $('dropOverlay');
  const fileInput = $('fileInput');
  let dragDepth = 0;

  const isFileDrag = (e) =>
    Boolean(e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files'));

  const show = () => {
    dropzone.classList.add('is-dragging');
    overlay.hidden = false;
  };
  const hide = () => {
    dragDepth = 0;
    dropzone.classList.remove('is-dragging');
    overlay.hidden = true;
  };

  window.addEventListener('dragenter', (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    dragDepth += 1;
    show();
  });
  window.addEventListener('dragover', (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    show();
  });
  window.addEventListener('dragleave', (e) => {
    if (!isFileDrag(e)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) hide();
  });
  window.addEventListener('drop', (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    hide();
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    loadFile(file);
  });

  fileInput.addEventListener('change', () => {
    loadFile(fileInput.files && fileInput.files[0]);
    fileInput.value = '';
  });
}

function bindEvents() {
  const htmlPasteEl = $('htmlPaste');
  const debouncedParse = debounce(() => {
    if ($('autoParse').checked) parse();
  }, 350);

  $('btnParse').addEventListener('click', () => {
    debouncedParse.cancel();
    parse();
  });
  $('btnDetect').addEventListener('click', detect);
  $('btnClear').addEventListener('click', () => clearAll(debouncedParse));
  $('btnPaste').addEventListener('click', pasteFromClipboard);
  $('btnUpload').addEventListener('click', () => $('fileInput').click());
  $('btnSampleGP').addEventListener('click', () => loadSample(SAMPLE_GP, 'source.gp'));
  $('btnSampleAS').addEventListener('click', () => loadSample(SAMPLE_AS, 'source.as'));
  $('themeToggle').addEventListener('click', toggleTheme);
  $('btnNotes').addEventListener('click', toggleNotes);

  bindExport('gp', 'gpCopy', 'gpDownload', 'google_play_bundle_ids', 'source.gp');
  bindExport('as', 'asCopy', 'asDownload', 'app_store_app_ids', 'source.as');

  htmlPasteEl.addEventListener('input', () => {
    updateCharCount();
    if ($('autoParse').checked) {
      debouncedParse();
    } else {
      setStatus(t('status.dirty'), '');
    }
  });

  htmlPasteEl.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      debouncedParse.cancel();
      parse();
    }
  });

  $('autoParse').addEventListener('change', (e) => {
    if (e.currentTarget.checked) {
      if ((htmlPasteEl.value || '').trim()) parse();
    } else {
      debouncedParse.cancel();
      setStatus(t('status.autoOff'), '');
    }
  });

  $('gpFilter').addEventListener('input', () => applyView('gp'));
  $('asFilter').addEventListener('input', () => applyView('as'));
  $('gpSort').addEventListener('change', () => applyView('gp'));
  $('asSort').addEventListener('change', () => applyView('as'));

  $('langSelect').addEventListener('change', async (e) => {
    await setLang(e.target.value);
    syncThemeControl();
    updateCharCount();
    if ((htmlPasteEl.value || '').trim()) {
      parse();
    } else {
      applyView('gp');
      applyView('as');
      setStatus(t('status.ready'), '');
    }
  });

  bindDragAndDrop();
}

async function init() {
  initTheme();
  bindEvents();
  updateCharCount();
  applyView('gp');
  applyView('as');
  setStatus(t('status.ready'), '');

  await initI18n();
  $('langSelect').value = getLang();
  syncThemeControl();
  updateCharCount();
  if (($('htmlPaste').value || '').trim()) {
    parse();
  } else {
    applyView('gp');
    applyView('as');
    setStatus(t('status.ready'), '');
  }
}

init();
