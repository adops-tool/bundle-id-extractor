import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractGooglePlayBundleIds,
  extractAppStoreAppIds,
  detectSources,
  parseAll,
} from '../assets/js/parser.js';
import { filterIds, sortIds, formatExport } from '../assets/js/utils.js';

test('google play: extracts package names and dedupes in order', () => {
  const html = [
    '<a href="https://play.google.com/store/apps/details?id=com.example.alpha&hl=en">A</a>',
    '<a href="/store/apps/details?id=com.example.beta">B</a>',
    '<a href="/store/apps/details?id=com.example.alpha">A again</a>',
  ].join('\n');
  const { allCount, uniq } = extractGooglePlayBundleIds(html);
  assert.equal(allCount, 3);
  assert.deepEqual(uniq, ['com.example.alpha', 'com.example.beta']);
});

test('google play: handles escaped ampersands', () => {
  const html = '<a href="/store/apps/details?id=com.example.app&amp;hl=en">x</a>';
  assert.deepEqual(extractGooglePlayBundleIds(html).uniq, ['com.example.app']);
});

test('google play: handles query params before id', () => {
  const html = [
    '<a href="https://play.google.com/store/apps/details?hl=en&id=com.example.one">1</a>',
    '<a href="/store/apps/details?hl=uk&amp;id=com.example.two&amp;gl=UA">2</a>',
  ].join('\n');
  assert.deepEqual(extractGooglePlayBundleIds(html).uniq, ['com.example.one', 'com.example.two']);
});

test('google play: empty input gives empty result', () => {
  assert.deepEqual(extractGooglePlayBundleIds(''), { allCount: 0, uniq: [] });
  assert.deepEqual(extractGooglePlayBundleIds('<p>nothing here</p>'), { allCount: 0, uniq: [] });
});

test('app store: extracts numeric ids from web urls', () => {
  const html = [
    '<a href="https://apps.apple.com/us/app/example-alpha/id123456789">A</a>',
    '<a href="https://apps.apple.com/us/app/example-beta/id987654321">B</a>',
    '<a href="https://apps.apple.com/us/app/example-alpha/id123456789">A again</a>',
  ].join('\n');
  const { allCount, uniq } = extractAppStoreAppIds(html);
  // Both patterns match the same URL, so raw matches double-count by design.
  assert.equal(allCount, 6);
  assert.deepEqual(uniq, ['123456789', '987654321']);
});

test('app store: extracts ids from itms-apps links', () => {
  const html = '<a href="itms-apps://apps.apple.com/us/app/example-gamma/id555666777">G</a>';
  assert.deepEqual(extractAppStoreAppIds(html).uniq, ['555666777']);
});

test('app store: ignores ids shorter than 6 digits', () => {
  const html = '<a href="https://apps.apple.com/us/app/short/id12345">x</a>';
  assert.deepEqual(extractAppStoreAppIds(html).uniq, []);
});

test('detectSources: recognizes google play and app store', () => {
  assert.deepEqual(detectSources('<a href="https://play.google.com/store/apps/details?id=com.a.b">'), {
    hasGP: true,
    hasAS: false,
  });
  assert.deepEqual(detectSources('<a href="https://apps.apple.com/us/app/x/id123456789">'), {
    hasGP: false,
    hasAS: true,
  });
  assert.deepEqual(detectSources('<p>plain text</p>'), { hasGP: false, hasAS: false });
});

test('parseAll: combines both extractors', () => {
  const html = [
    '<a href="/store/apps/details?id=com.example.app">GP</a>',
    '<a href="https://apps.apple.com/us/app/x/id123456789">AS</a>',
  ].join('\n');
  const { gp, as, sources } = parseAll(html);
  assert.deepEqual(gp.uniq, ['com.example.app']);
  assert.deepEqual(as.uniq, ['123456789']);
  assert.deepEqual(sources, { hasGP: true, hasAS: true });
});

test('utils: filter, sort, and export formats', () => {
  const ids = ['com.zeta.app', 'com.alpha.app', 'com.beta.tool'];
  assert.deepEqual(filterIds(ids, 'APP'), ['com.zeta.app', 'com.alpha.app']);
  assert.deepEqual(sortIds(ids, 'az'), ['com.alpha.app', 'com.beta.tool', 'com.zeta.app']);
  assert.deepEqual(sortIds(ids, 'za'), ['com.zeta.app', 'com.beta.tool', 'com.alpha.app']);
  assert.deepEqual(sortIds(ids, 'found'), ids);
  assert.equal(formatExport(['a', 'b'], 'txt'), 'a\nb\n');
  assert.equal(formatExport(['a', 'b'], 'csv'), 'id\r\n"a"\r\n"b"\r\n');
  assert.equal(formatExport(['a'], 'json'), '[\n  "a"\n]\n');
});
