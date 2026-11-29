export function $(id) {
  return document.getElementById(id);
}

export function uniqPreserveOrder(arr) {
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function debounce(fn, wait) {
  let timer = null;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

export function filterIds(ids, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return [...ids];
  return ids.filter((id) => id.toLowerCase().includes(q));
}

export function sortIds(ids, mode) {
  const copy = [...ids];
  if (mode === 'az') copy.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  if (mode === 'za') copy.sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));
  return copy;
}

export function formatExport(ids, format) {
  if (format === 'json') return `${JSON.stringify(ids, null, 2)}\n`;
  if (format === 'csv') {
    const rows = ['id', ...ids.map((id) => `"${String(id).replaceAll('"', '""')}"`)];
    return `${rows.join('\r\n')}\r\n`;
  }
  return `${ids.join('\n')}\n`;
}

// Clipboard API needs a secure context and can be denied by the browser,
// so fall back to the legacy execCommand path instead of failing silently.
export async function copyText(text) {
  if (!text || !text.trim()) return false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback.
  }

  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.setAttribute('aria-hidden', 'true');
  ta.style.position = 'fixed';
  ta.style.top = '0';
  ta.style.left = '-9999px';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, ta.value.length);

  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

export function downloadText(text, filename) {
  if (!text || !text.trim()) return false;
  const ext = filename.split('.').pop().toLowerCase();
  const mime =
    ext === 'json'
      ? 'application/json;charset=utf-8'
      : ext === 'csv'
        ? 'text/csv;charset=utf-8'
        : 'text/plain;charset=utf-8';
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.hidden = true;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
  return true;
}
