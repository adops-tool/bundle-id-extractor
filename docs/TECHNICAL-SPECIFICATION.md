# Technical Specification — Bundle IDs Parser

**Repository:** `adops-tool/Google-Play-bundle-IDs` · **Branch:** `arena/c722130a-google-play-bundle-ids` · **Base commit:** `693563e4` · **Date:** 2026-11-28
**Document status:** Final. Interview question was presented to the product owner and skipped; all owner-intent items are therefore either marked **Observed** (derivable from code/tests/README) or **Inferred** (engineering judgment, not owner-confirmed). No source files were modified; see §14 Roadmap.

---

## 1. System Overview

A single-page, zero-dependency, browser-native utility ("Bundle IDs Parser") for **app inventory and ad-ops reconnaissance**. The user pastes the raw HTML of a store listing, search-results grid, or publisher catalog; the app extracts two deduplicated, export-ready lists entirely client-side:

- **Google Play bundle IDs** — package names (`com.example.app`) from `/store/apps/details?id=…` URLs.
- **App Store numeric App IDs** (`id123456789`) — from three URL shapes: `apps.apple.com` web URLs, `itunes.apple.com`, and the `itms-apps://` deep-link scheme.

Nothing is transmitted off-page. The only network request ever issued is the same-origin locale bundle (`./locales/{en,ru,uk}.json`). There is no build step, no package.json, no transpiler; tests run on Node's built-in `node:test`.

**Runtime shape:** static site, deployable to any static host / CDN (Vercel-ready with zero configuration).

---

## 2. Module Map & Data Flow

```text
index.html ──▶ assets/js/app.js (composition root: binds events, orchestrates)
                    │
                    ├──▶ parser.js   (pure, DOM-free: extraction + source detection)
                    ├──▶ ui.js       (DOM rendering, module-level result state, theme)
                    ├──▶ i18n.js     (locale fetch + cache + 3-tier fallback, applyI18n)
                    ├──▶ utils.js    ($, uniqPreserveOrder, debounce, filter/sort, export, clipboard)
                    └──▶ samples.js  (two inline sample documents)
bundle-crawler.html ──▶ meta-refresh + location.replace() → index.html (legacy alias)
tests/parser.test.mjs ──▶ node:test over parser.js only
```

**Read path:** `textarea#htmlPaste` → `parse()` → `parseAll(html)` → `{ gp, as, sources }` → `renderResults()` stores raw results in a module-level `state` singleton → `applyView(kind)` derives the visible list via `filterIds` + `sortIds` → `<pre id="gpOut|asOut">`, counters, meta line.

**Write/export path:** `getVisibleIds(kind)` re-derives visible list from (raw state × filter input × sort select) on every action → `formatExport(ids, format)` (`.txt` / `.csv` / `.json`) → `downloadText()` or `copyText()` with `execCommand` fallback.

**Invariant worth preserving:** export always operates on the *visible* (filtered/sorted) list, never on the raw set. Any refactor that changes `getVisibleIds` semantics silently changes export behavior.

---

## 3. Key Architectural Decisions (Observed & Inferred)

| # | Decision | Status | Notes |
|---|----------|--------|-------|
| D1 | Extraction via anchored regexes over the raw HTML string, not `DOMParser` + `querySelectorAll('a[href]')` | Observed | `parser.js` is deliberately DOM-free and importable in Node (the test suite does exactly this). Regexes are `g`-flag with no nested quantifiers → linear-time matching, no catastrophic backtracking. Recall is favored over precision (e.g., `id=` capture stops at `&`, so `&amp;` entities work naturally). |
| D2 | Raw matches and unique IDs are both surfaced (`allCount` vs `uniq.length`) | Observed | `allCount` for App Store **intentionally double-counts**: web-URL matches are hit by both `re1` and `re2` (test asserts `allCount === 6` for 3 URLs). The README/tests document this as a feature — multi-pattern double-counting is exposed, not hidden. |
| D3 | No framework / no build / no dependencies | Observed | Evergreen browsers only; `type="module"`; Node ≥ 18 for tests. |
| D4 | Module-level mutable singletons instead of a store | Observed | `ui.js` holds `state`; `i18n.js` holds `dict`, `fallbackDict`, `currentLang`, `cache`. Adequate for a single-instance page; it is the codebase's central structural weakness (see §9). |
| D5 | 400 ms debounce on auto-parse; toggle to disable | Observed | Load-bearing for 10 MB documents (file cap `MAX_FILE_BYTES = 10 * 1024 * 1024`). |
| D6 | i18n via lazy `fetch` + in-memory `Map` cache + three-tier fallback (`dict` → `fallbackDict`(en) → key literal) | Observed | Only network dependency in the app. |
| D7 | Theme seeded from `prefers-color-scheme`, overridable, persisted in `localStorage[bundle-crawler:theme]`; `data-theme` attribute drives CSS custom properties | Observed | Pre-paint seeding happens via the static `data-theme="light"` attribute on `<html>`; `initTheme()` may flip it post-load → brief flash (see §12). |
| D8 | Persistence guarded with `try/catch` everywhere (private-mode Safari etc.) | Observed | Theme/lang writes are non-fatal on failure. |
| D9 | `textContent`/`setAttribute` only, never `innerHTML` | Observed | XSS-safe rendering of untrusted pasted content; no sanitizer needed given this constraint is kept. |
| D10 | Legacy `bundle-crawler.html` redirect retained | Observed | Signals an external-facing legacy URL worth preserving; removal is a breaking change for existing bookmarks/emails. |
| D11 | Why regexes were preferred over DOM parsing; why locale fetch is awaited before event binding | **Interview skipped — not owner-confirmed** | See §15 Open Questions. |

---

## 4. Extraction Pipeline Deep-Dive

### 4.1 Google Play
`/\/store\/apps\/details\?id=([a-zA-Z0-9._]+)/g` — single pass. Capture class `[a-zA-Z0-9._]+` is correct for the documented package-name grammar; it deliberately excludes `&`, quotes, `<`, whitespace, and `/`, which is what makes `&amp;` and query-string tails (`&hl=en`) behave without special-casing.

**Edge behaviors:** root-relative links ✓, absolute `play.google.com` ✓, HTML-escaped ampersands ✓, ID followed directly by quote/angle bracket/newline ✓. Uppercase in package names is tolerated (lenient, harmless). Trailing dots/underscores inside a match are possible in pathological input (permissive by design).

### 4.2 App Store
Three independent passes, merged into one output array:
| Pass | Pattern shape | Target |
|------|---------------|--------|
| `re1` | `/\/app\/[^"'\s<>]*\/id(\d{6,})/g` | `apps.apple.com/…/app/name/id123…` web URLs |
| `re2` | `(?:apps\.apple\.com\|itunes\.apple\.com)[^"'\s<>]*\bid(\d{6,})` | host-anchored web URLs (overlapping re1) |
| `re3` | `itms-apps:\/\/[^"'\s<>]*\bid(\d{6,})` | deep links in emails/third-party pages |

Numeric IDs require **≥ 6 digits**. `allCount` inflates by counting overlapping passes; `uniq` is order-preserving via `uniqPreserveOrder`.

### 4.3 Source detection
`detectSources()` — up to 2 tests for GP (`play.google.com/store/apps` or `/store/apps/details?id=`) and up to 4 for AS (locale-prefixed `apps.apple.com/xx/`, generic `/app/…/id\d{6,}`, `itunes.apple.com`, `itms-apps://`). JavaScript `||` short-circuits, so the worst case is bounded but still ~10 total O(n) scans per `parseAll` (see §8).

### 4.4 Contract surfaced in UI
- `allCount` raw matches, `uniq.length` unique, rendered as `t('results.meta', …)` / `results.metaFiltered` when a filter is active.
- Heuristic warnings: no store signature detected; GP with ≤ 15 unique IDs → "lazily loaded" hint. Both are overridden/co-composed with the `status.detected` message path in `parse()`.

---

## 5. i18n Architecture

- Supported: `en` (fallback), `ru`, `uk` — order in `SUPPORTED` is irrelevant; `langSelect` markup order governs UX.
- Flow: `initI18n()` → `detectInitialLang()` (localStorage, validated against `SUPPORTED`) → `loadLocale()` → `fetchDict()` (Map cache, `cache: 'no-cache'`) → `applyI18n()` walks `[data-i18n]`, `[data-i18n-placeholder]`, `[data-i18n-aria-label]` and sets `document.documentElement.lang`.
- Lookup: `t(key, vars)` → `dict[key] ?? fallbackDict[key] ?? key`, then `{name}` interpolation via `String.replaceAll`.
- Persistence write-back in `initI18n()` drops stale/unsupported stored values.

**Gaps:** `getSupportedLangs()` has no callers (dead export); locale fetch failure resolves to `dict = {}` silently, so a missing bundle degrades to rendering raw keys rather than a visible error state (by design, but worth an owner decision).

---

## 6. UI / UX Architecture

- Semantic landmarks (`header`/`main`/`footer`), `<label>`-associated controls, `role="status" aria-live="polite"` status line and toast, `aria-label`s via `data-i18n-aria-label`, visible focus rings, `<noscript>` guard, keyboard shortcut `Ctrl/Cmd+Enter` inside the textarea.
- Input intake: paste, clipboard read (with denial handling), file upload, drag-and-drop with overlay; 10 MB cap with localized error.
- Derived view model: filter (case-insensitive substring) and sort (`found` | `az` | `za`) are applied per card at render time; raw `state` is never mutated by view operations — the exported list therefore always mirrors the *visible* selection.
- Theme: `data-theme` on `<html>`; tokens in `assets/css/tokens.css` (light `:root`, dark `[data-theme="dark"]`).

---

## 7. Persistence & Privacy

| Key | Purpose | Failure mode |
|-----|---------|--------------|
| `bundle-crawler:theme` | `light`/`dark` | non-persisted theme; no error |
| `bundle-crawler:lang` | `en`/`ru`/`uk` | reverts to `en` next visit; stale value cleaned on init |

Privacy posture: no telemetry, no analytics, no third-party requests; untrusted HTML never enters the DOM as markup; uploads never leave the device. This posture is a product feature and any future change (e.g., error reporting) must be opt-in and disclosed.

---

## 8. Performance Audit

### 8.1 Complexity of the current implementation (n = input bytes, k = matches, u = unique)

| Stage | Time | Extra space | Notes |
|-------|------|-------------|-------|
| `extractGooglePlayBundleIds` | O(n) scan | O(k) match array + O(u) Set/out | Single pass. Allocates the `m` capture each iteration. |
| `extractAppStoreAppIds` | **3 × O(n)** scan | O(k) | re1 and re2 both match the same web URL → double-counting; three full passes is 3× the necessary work. |
| `detectSources` | ≤ 6 × O(n) test() | O(1) | `||` short-circuits per group but groups are independent. |
| `uniqPreserveOrder` | O(u) | O(u) | Optimal. |
| `filterIds` (per keystroke) | O(u · L) | O(u) copy | `query` lowercased once (good) but `id.toLowerCase()` re-computed **per id per keystroke**; `[...ids]` copy even when `!q`. |
| `sortIds` (per view) | O(u log u · c) | O(u) copy | `localeCompare` (collation) cost `c` ≈ 30–100 ns/pair; for ASCII store IDs, code-unit compare is ~10–50× cheaper and locale-independent. |
| `renderResults`/`applyView` (per parse) | O(u) | O(u) | `String.join` builds the `<pre>` text; unavoidable. |
| `parseAll` total | **≈ 10 linear scans of n** | O(k + u) | O(n) class, but constant ≈ 10; on a 10 MB document that is ~100 MB of regex scanning on the main thread. |

**Bottlenecks, in order of impact:**
1. **Main-thread parsing of pathological input.** A 10 MB HTML page (allowed by the file cap) triggers ~10 full regex scans synchronously on every debounced keystroke → multi-hundred-ms jank, frozen UI, dropped frames. No Web Worker, no chunking, no early bailout.
2. **Triple-scan AS extraction + overlapping patterns** — pure constant-factor waste; also inflates `allCount`, which is documented behavior but costs two extra O(n) passes on every parse.
3. **Full re-parse on every input event** even when the delta cannot introduce/remove IDs cheaply; no memoization of the last parsed text.
4. **`localeCompare` in sort on every view update** — measurable at u ≥ 10⁴.
5. **Redundant `toLowerCase()` per id per filter keystroke.**
6. Minor: `initI18n()` awaits locale fetch before binding UI events → dead buttons on slow networks; `updateCharCount()` calls `t()` (object lookup + `replaceAll`) per keystroke; repeated `document.getElementById` in hot paths (layout cache is fine, but `$` is unmemoized).

### 8.2 Optimization plan (behavior-preserving)

**O1 — One collection pass per pattern set, single result array.** Replace the three copy-pasted `while ((m = re.exec(html))) ids.push(m[1])` blocks with one helper (also removes duplication):

```js
function collectMatches(html, pattern, out) {
  const re = new RegExp(pattern.source, 'g'); // or pass prebuilt re
  let m;
  while ((m = re.exec(html)) !== null) out.push(m[1]);
  return out;
}
```

**O2 — Merge the two web-URL patterns.** `re1` ⊂ matches-of-`re2` for the same strings; one combined pass `/(?:\/app\/[^"'\s<>]*\/id|(?:apps|itunes)\.apple\.com[^"'\s<>]*\bid)(\d{6,})/g` (or simply delete re1 and keep re2 + re3, verifying the test suite still encodes the intended double-count contract — if `allCount === 6` is a *contract*, keep both passes but recognize the cost is 2×; if it is incidental, dedupe raw matches and change the test deliberately).

**O3 — Fuse detection into extraction.** `parseAll` currently scans with `detectSources` after extraction. Carry two booleans out of the extraction pass (a GP hit sets `hasGP`; any AS hit sets `hasAS`) and derive `sources` with zero extra scans. `detectSources()` remains exported for the standalone "Detect sources" button (used without extraction) — acceptable single use.

**O4 — Parse off the main thread for large input.** `new Worker('assets/js/parser-worker.js', { type: 'module' })`; fall back to synchronous path below a size threshold (e.g., 512 KB). The Worker posts `{gp, as, sources}` back. Keeps 10 MB pages interactive; zero behavior change, some complexity — gate behind the existing 10 MB cap.

**O5 — Memoize last input.** Cache `lastHtml` (or its `(length, hash)` under a cheap rolling hash); skip re-parse when unchanged (covers blur/focus and language-switch `parse()` calls).

**O6 — Sort with code-unit compare** for store IDs (ASCII): `copy.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))`. Deterministic across locales and ~10–50× cheaper than `localeCompare`. Note: ordering of mixed-case IDs changes (code-unit: uppercase before lowercase) — acceptable for ASCII package names/numeric IDs; document it.

**O7 — Cache lowercased IDs for filtering** (`Map<id, lower>` built once per render or memoized in `applyView`), or filter on the fly with a precomputed lowercase array stored alongside `state[kind]`.

**O8 — Bind events before `await initI18n()`** (or bind synchronously and let i18n re-render labels when ready) so the UI is never dead on slow networks.

### 8.3 Metric comparison (projected)

| Metric | Original | After O1–O8 |
|--------|----------|-------------|
| Big-O time of `parseAll` | O(n), ~10 sequential scans | O(n), ~3–4 scans (extraction only) |
| `allCount` AS inflation | 2× per web URL (by design) | 1× (if O2 applied; contract change) or unchanged (if kept) |
| Main-thread block on 10 MB page | ~10 scans ≈ 100 MB regex work | ~0 (Worker) or ≤ 4 scans sync |
| Sort cost (u = 10⁴) | 10⁴ log₂ 10⁴ ≈ 1.3×10⁵ collations | ~1.3×10⁵ code-unit compares (≈10–50× cheaper per op) |
| Filter cost per keystroke | u × toLowerCase | u (cached lowers) |
| Space | O(k + u) | O(k + u) — unchanged (asymptotically optimal already) |
| Constant factors | high | low–medium |
| Worst-case UI freeze | seconds on 10 MB | < 50 ms (Worker) |

Memory is already asymptotically optimal (O(k + u)); the wins are constant-factor scan elimination and moving the irreducible work off the critical path. No further data-structure changes are warranted — a Set-backed dedup is already the right structure, and lists are small enough that streaming/rope structures would be over-engineering.

---

## 9. SOLID & Clean Code Review (mapped to principles)

Severity: 🔴 high · 🟠 medium · 🟡 low. "Verdict" states whether new abstraction is justified (anti-over-engineering guardrail: only where coupling/rigidity actually exists).

| # | Finding (file) | Principle | Severity | Recommended action | Verdict |
|---|----------------|-----------|----------|--------------------|---------|
| S1 | `ui.js` mixes DOM rendering, module-level result state, theme persistence, toast timing, and clipboard-adjacent view logic | **SRP** | 🟠 | Split into `result-state.js` (state + `renderResults`/`clearResults`/`getVisibleIds`), `theme.js`, `toast.js`, leaving `ui.js` as thin view helpers. Keep `applyView` pure-ish by injecting the filter/sort element values. | Justified — real cohesion failure, not stylistic |
| S2 | `i18n.js` mixes fetching, caching, storage, DOM walking, and translation lookup | **SRP** | 🟠 | Split `LocaleStore` (fetch+Map cache) from `I18nService` (`t`, `applyI18n`, `setLang`). Inject `fetch` for testability. | Justified |
| S3 | Adding a third store (e.g., Chrome Web Store) means editing `parser.js` internals, `detectSources`, AND hard-wired `gp*`/`as*` element lookups in `app.js`/`ui.js` | **OCP** | 🟠 | Introduce a `STORE_SOURCES` registry: `[{ key: 'gp', extract, detect }, …]`; loop to render cards/exports. | Justified only if a third source is actually on the roadmap — otherwise defer |
| S4 | `extractAppStoreAppIds` copy-pastes the `while (re.exec)` loop 3× | Clean Code (DRY), SRP-adjacent | 🟡 | Extract `collectMatches()` (O1). | Justified |
| S5 | `app.js` `init()` binds everything inline; `bindExport` is correctly parameterized (good) | **SRP** | 🟡 | Extract `bindEditorShortcuts()`, `bindExports()`; keep `init()` a flat wiring list. Pure readability, no abstraction risk. | Justified, mechanical |
| S6 | `utils.js` mixes pure helpers (`uniqPreserveOrder`, `filterIds`, `sortIds`, `formatExport`) with DOM/`navigator` side effects (`$`, `copyText`, `downloadText`) | **SRP** / **ISP** | 🟠 | Split `utils.js` → `collections.js` (pure) + `dom.js` (effectful). ISP: consumers import only what they use. | Justified |
| S7 | No inheritance, interfaces, or polymorphic hierarchies anywhere | **LSP** | ✅ | N/A — nothing to violate. Keep it that way. | Guardrail: do not add class hierarchies |
| S8 | Modules import concrete implementations directly (`app.js`→`ui.js`, `ui.js`→`i18n.js`); no DI container | **DIP** | 🟡 | DIP is already honored at the correct boundary: the extraction core depends on an injected `html: string` (ports-and-adapters-lite). Injecting `fetch` into i18n (S2) suffices; a DI framework would be over-engineering. | Partial — only at testability boundaries |
| S9 | `parser.js` single responsibility (extraction) ✅; `app.js` composition root ✅; functions ≤ ~30 lines, names intention-revealing | **SRP** | ✅ | No change | — |
| S10 | Mutable module singletons (`state`, `dict`, `toastTimer`) shared across functions | Clean Code (minimize scope/side effects) | 🟠 | Contain mutation behind narrow functions (already the case); export read-only views (`getVisibleIds`) rather than raw `state`. Consider freezing `state` shape. | Justified, lightweight |
| S11 | Comments that restate intent-obscuring code are absent; remaining comments explain *why* (e.g., Clipboard/secure-context note) — good | Clean Code | ✅ | Keep only why-comments; drop `// Common web URLs` style section markers once `collectMatches` names them | — |
| S12 | `clearResults()` resets filter inputs but not sort selects — asymmetry | Clean Code correctness | 🟡 | Reset sort selects to `found` or document intentional persistence; align with the "clear = pristine" mental model | Buglet, fix |
| S13 | Exported `getSupportedLangs()` and `getLang()` consumers | Clean Code (dead code) | 🟡 | Remove or use | Trivial |
| S14 | Export format logic duplicated conceptually (`bindExport` ×2) — already parameterized; CSV escaping absent (IDs contain no `,"`\n` → safe) | **OCP** ✅ | 🟡 | Document CSV safety assumption next to `formatExport` | Comment only |
| S15 | `allCount` AS double-counting exposed as "by design" | Correctness-adjacent design flaw | 🟠 | Either document as a first-class metric ("raw pattern hits") or count unique positions. Do **not** silently change — it alters the documented contract and tests | Owner decision required |

**Anti-over-engineering statement:** LSP/ISP are already satisfied; no factories, no repositories, no interfaces-for-one-implementation. The only new structure recommended is (a) one collector helper, (b) one optional source registry **if** multi-store support is planned, (c) module splits under S1/S2/S6 — all rooted in existing coupling, not pattern-chasing.

---

## 10. Testing Strategy & Gaps

- **Current:** 8 `node:test` cases over `parser.js` only — dedupe order, `&amp;` handling, empty input, ≥ 6-digit rule, `detectSources` truth table, `parseAll` composition, and the deliberate AS double-count contract.
- **Gaps:** (1) `utils.js` pure functions (`filterIds` case/Unicode, `sortIds` ordering of mixed case, `formatExport` JSON/CSV exactness); (2) i18n fallback chain (missing key → en → key literal; stale-storage cleanup); (3) `ui.js` view derivation (`getVisibleIds` with filter+sort combinations) — extract logic from DOM to make this testable in Node; (4) 10 MB smoke/perf budget test; (5) Worker path (once O4 lands).
- **Contract tests to pin before refactoring:** `allCount: 6` AS behavior, order-preserving dedupe, `textContent`-only rendering (static guard), export-operates-on-visible-list.

---

## 11. Security & Privacy

- Untrusted input never reaches `innerHTML`/`outerHTML`/`document.write` — only `textContent` and attribute setting; pasted HTML is inert string data throughout the pipeline.
- Download via `Blob` + object URL, revoked immediately after `a.click()` — no URL leaks.
- Clipboard fallback uses a transient off-screen `<textarea>`, removed in all paths (`ta.remove()` runs outside the inner try/catch — verified correct).
- File intake capped at 10 MB; extension allowlist `.html/.htm/.txt` (advisory only — content is parsed as text regardless, which is safe).
- No cookies, no `credentials: include`, no third-party origins. Locale fetch uses same-origin relative path with `no-cache`.
- CSP recommendation for static hosts: `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'` — fully compatible with the current implementation (inline scripts only in `bundle-crawler.html`, which needs either a hash or a move into a module).

---

## 12. Deployment & Operations (Vercel)

- Static, zero-build: serve repo root. `vercel.json` not required; optionally add explicit `cleanUrls: true` behavior equivalent, plus security headers (CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`).
- Cache: content-named assets can be `max-age=31536000, immutable`; `index.html`, `locales/*.json` short or `must-revalidate`.
- **FOUC fix:** mirror the theme bootstrap inline in `<head>` (`try{document.documentElement.dataset.theme=localStorage.getItem('bundle-crawler:theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}`) or accept the flash (current behavior). Small inline script conflicts with a strict `script-src 'self'` CSP → prefer hash or accept-flash trade-off.
- `bundle-crawler.html` must remain deployed (legacy URLs); the redirect chain is http-refresh + `location.replace` (no SEO equity loss concern at this scale).
- Monitoring: none by design (privacy). For a public deployment, at minimum enable Vercel's anonymous usage analytics **only if** disclosed; otherwise ship as-is.

---

## 13. Scalability Limits & Compromises

| Dimension | Current ceiling | Compromise made | Consequence |
|-----------|-----------------|-----------------|-------------|
| Input size | 10 MB hard cap | regex-over-DOM | Linear but high-constant main-thread cost; jank near cap |
| Catalogue size | u ≈ 10⁵ comfortably | in-memory arrays + `join('\n')` into `<pre>` | DOM text node with 10⁵ lines is heavy but works; WASM/virtualized list not justified |
| Stores supported | GP + AS only | hard-wired two cards | Third store needs OCP refactor (S3) |
| Languages | en/ru/uk | fetch-per-language | adding a locale = one JSON file + one `<option>` — cheap, but `SUPPORTED` is manual |
| Offline | full after first load | locale fetch not cached by SW | no service worker (deliberate: simplicity, cache-invalidation risk) |
| Sharing results | none (export-only) | privacy-first | no permalink/QR sharing — intentional |
| Correctness of extraction | recall-first | regex can match IDs in comments/scripts/JSON blobs that aren't store links | false positives possible (e.g., `…details?id=` in a code sample) — inherent to D1; documented |

---

## 14. Refactor Roadmap (prioritized, behavior-preserving)

**Phase 0 — Pin contracts (½ day):** add utils/i18n unit tests + contract tests from §10; CI via `node --test`.
**Phase 1 — Constant-factor wins (½ day, no architecture):** O1 `collectMatches`, O5 input memoization, O6 code-unit sort, O7 cached lowercase filtering, S12 sort-reset fix, S13 dead-export removal, O8 bind-before-await.
**Phase 2 — Detection fusion (1 day):** O3 fused `parseAll`; keep `detectSources` for the button path; O2 behind a flag with a deliberate test-contract decision (S15).
**Phase 3 — Responsiveness (1–2 days, optional):** O4 Web Worker with sync fallback < 512 KB; Worker imports the same `parser.js` (DOM-free by design — this is D1 paying off).
**Phase 4 — Structure (1–2 days):** S1/S2/S6 module splits; optional S3 registry **only if** a third store is approved; remove redundant comments; keep everything else flat.
**Explicitly rejected:** DI containers, class hierarchies, repositories, TS migration, state managers, WASM — all unjustified at this scale.

---

## 15. Open Questions for the Owner (interview skipped — none were answered)

1. **Why regex extraction over `DOMParser`?** Was recall-on-malformed-HTML the deciding factor, Node-testability constraint, or historical? (Blocks O3/O4 design sign-off.)
2. **Is `allCount === 6` (AS raw-match double-counting) a documented contract** for ad-ops users, or incidental? (Blocks O2/S15.)
3. **Is a third store (e.g., Chrome Web Store, Microsoft Store) on the roadmap?** Gates the OCP registry (S3/Phase 4).
4. **Target maximum realistic input size?** If ≤ 1 MB, Phase 3 (Worker) is unnecessary; if near 10 MB, it is mandatory.
5. **Is the public Vercel deployment expected soon**, and are security headers/CSP in scope for this branch?
6. **Should failed locale fetch surface a visible warning** (currently silently renders keys)?

---

## 16. Summary

The codebase is a tightly-scoped, honestly-documented, zero-dependency browser utility whose core extraction engine is pure, testable, and linear-time. Its real defects are (1) constant-factor waste — ~10 full-document regex scans per parse on the main thread, triple-pattern AS matching with deliberate double-counting; (2) module-level mutable singletons and cohesion-drifted modules (`ui.js`, `i18n.js`, `utils.js`) — SRP/ISP debt, fixable without new paradigms; (3) latent extension rigidity (two hard-wired stores) — OCP debt to address only on demand. Performance headroom is constant-factor and threading, not asymptotic. No architectural re-platforming is justified; the roadmap in §14 preserves every observable behavior while making the app robust at its documented 10 MB ceiling.
