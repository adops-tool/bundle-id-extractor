import { uniqPreserveOrder } from './utils.js';

function collectMatches(html, pattern, out) {
  let match;
  while ((match = pattern.exec(html)) !== null) {
    out.push(match[1]);
  }
  return out;
}

// Google Play: /store/apps/details?id=com.example.app (also supports query params before id= and &amp;)
export function extractGooglePlayBundleIds(html) {
  const re = /\/store\/apps\/details\?(?:[^"'\s<>]*&(?:amp;)?)?id=([a-zA-Z0-9._]+)/gi;
  const all = collectMatches(html, re, []);
  return { allCount: all.length, uniq: uniqPreserveOrder(all) };
}

// App Store: /app/.../id123456789 or itms-apps://...id123...
// Public pages expose only the numeric App ID, never the iOS bundle ID.
export function extractAppStoreAppIds(html) {
  const ids = [];

  collectMatches(html, /\/app\/[^"'\s<>]*\/id(\d{6,})/g, ids);
  collectMatches(html, /(?:apps\.apple\.com|itunes\.apple\.com)[^"'\s<>]*\bid(\d{6,})/g, ids);
  collectMatches(html, /itms-apps:\/\/[^"'\s<>]*\bid(\d{6,})/g, ids);

  return { allCount: ids.length, uniq: uniqPreserveOrder(ids) };
}

export function detectSources(html) {
  const hasGP =
    /play\.google\.com\/store\/apps/i.test(html) ||
    /\/store\/apps\/details\b/i.test(html);
  const hasAS =
    /apps\.apple\.com\/[a-z]{2}\//i.test(html) ||
    /\/app\/.*\/id\d{6,}/.test(html) ||
    /itunes\.apple\.com/i.test(html) ||
    /itms-apps:\/\//i.test(html);
  return { hasGP, hasAS };
}

export function parseAll(html) {
  return {
    gp: extractGooglePlayBundleIds(html),
    as: extractAppStoreAppIds(html),
    sources: detectSources(html),
  };
}
