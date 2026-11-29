## Bundle IDs Parser System Architecture Diagram

This diagram shows how the static application loads, processes untrusted store-page HTML entirely in the client, renders derived results, and interacts with browser-only services without a server-side parsing API.

```mermaid
flowchart LR
    HOST["Static Host"] -->|serves| DOC["index.html<br/>Application Shell"]
    HOST -->|serves| CSS["CSS Assets<br/>tokens · base · components"]
    HOST -->|serves| LOCALES["Locale Dictionaries<br/>en · ru · uk"]

    DOC -->|loads as ES module| APP["app.js<br/>Composition Root"]
    DOC -->|applies| CSS

    USER["User"] -->|paste · upload · drop · keyboard| INPUT["HTML Input"]
    INPUT -->|raw HTML string| APP
    SAMPLES["samples.js<br/>Built-in Fixtures"] -->|sample HTML| APP

    APP -->|parseAll / detectSources| PARSER["parser.js<br/>Extraction Core"]
    PARSER -->|deduplicate in first-seen order| UTILS["utils.js<br/>Shared Helpers"]
    PARSER -->|gp · as · sources| APP

    APP -->|render and status commands| UI["ui.js<br/>View State and Rendering"]
    UI -->|filter · sort| UTILS
    UI -->|textContent updates| OUTPUT["Result Cards<br/>Counts · IDs · Status"]
    OUTPUT -->|visible results| USER

    APP -->|initialize / change language| I18N["i18n.js<br/>Localization Service"]
    I18N -->|same-origin fetch| LOCALES
    I18N -->|localized strings| APP

    I18N <-->|read / write language| STORAGE[("Browser localStorage")]
    UI <-->|read / write theme| STORAGE

    APP -->|read text| CLIPBOARD["Browser Clipboard API"]
    UTILS -->|write text with fallback| CLIPBOARD
    UTILS -->|Blob and object URL| DOWNLOAD["Browser Download"]
    CLIPBOARD -->|pasted HTML| APP
    DOWNLOAD -->|TXT · CSV · JSON| USER

    TESTS["node:test Suite"] -->|imports and verifies| PARSER
    TESTS -->|verifies helper behavior| UTILS
```

### Structural Breakdown

#### Entities / Nodes

1. **Static Host**
   - Serves the repository as immutable or cacheable static files.
   - May be GitHub Pages, Vercel, Netlify, nginx, or a local development server.
   - Performs no parsing, persistence, authentication, or business-logic execution.

2. **`index.html` — Application Shell**
   - Defines the semantic page structure, controls, result cards, status regions, and accessibility attributes.
   - Loads `assets/js/app.js` with `type="module"` and references the three CSS assets.
   - Provides stable DOM IDs that form the internal contract consumed by `app.js` and `ui.js`.

3. **CSS Assets**
   - `tokens.css` defines light and dark design tokens.
   - `base.css` defines reset, typography, layout, and focus behavior.
   - `components.css` defines cards, controls, result lists, toasts, and the drop-zone presentation.
   - CSS has no control-flow responsibility; it projects the theme selected through the document's `data-theme` attribute.

4. **User**
   - Supplies source HTML, selects samples, changes view settings, and initiates clipboard or download actions.
   - Receives all parsed output directly in the browser.
   - Never sends source HTML to a project-operated parsing server because no such server exists.

5. **HTML Input**
   - Represents the raw string accepted from the textarea, Clipboard API, file picker, drag-and-drop, keyboard workflow, or built-in sample.
   - May contain untrusted markup. The string is scanned but is never injected into the document as executable HTML.
   - File-based intake is capped at 10 MB by `app.js`; direct paste and direct module calls do not use that UI-level cap.

6. **`app.js` — Composition Root**
   - Initializes theme and localization, binds every DOM event, and coordinates parsing, detection, status, file loading, clipboard intake, sample loading, exports, filtering, sorting, and language changes.
   - Applies a 400 ms trailing debounce to optional auto-parsing.
   - Converts parser results into UI commands but does not own the extraction regexes or result-card state.

7. **`samples.js` — Built-in Fixtures**
   - Exports one synthetic Google Play document and one synthetic App Store document.
   - Deliberately includes repeated links and escaped query syntax so users can observe extraction and deduplication without obtaining an external page.
   - Contains static data and performs no I/O.

8. **`parser.js` — Extraction Core**
   - Provides `extractGooglePlayBundleIds`, `extractAppStoreAppIds`, `detectSources`, and `parseAll`.
   - Scans input with store-specific regular expressions, records raw-match counts, and returns order-preserving unique identifiers.
   - Is deliberately DOM-free and synchronous, allowing the same code to execute in a browser, Node.js, a worker, or a bundler.

9. **`utils.js` — Shared Helpers**
   - Provides order-preserving deduplication, debounce, filter, sort, and export formatting primitives.
   - Also contains narrow browser adapters for element lookup, clipboard writes, and file downloads.
   - Returns new arrays from filtering and sorting so projections do not mutate parser state.

10. **`ui.js` — View State and Rendering**
    - Owns the current raw Google Play and App Store result objects.
    - Derives each visible list from raw state through `filterIds` and `sortIds` on every render or export request.
    - Writes IDs and messages with `textContent`, controls counters and toasts, and manages light/dark theme persistence.

11. **Result Cards**
    - Display Google Play package names and App Store numeric IDs in separate views.
    - Present visible counts, raw-versus-unique metadata, status feedback, filters, sort modes, copy controls, and download controls.
    - Contain rendered text only; pasted markup is not interpreted as DOM content.

12. **`i18n.js` — Localization Service**
    - Maintains the selected language, selected dictionary, English fallback dictionary, and an in-memory dictionary cache.
    - Resolves translation keys through selected dictionary → English fallback → raw key.
    - Applies text, placeholder, and accessible-label translations and interpolates named placeholders such as `{count}`.

13. **Locale Dictionaries**
    - `locales/en.json`, `locales/ru.json`, and `locales/uk.json` contain flat key/value translation maps.
    - Are fetched only from the same deployment origin.
    - Manage presentation strings, not user HTML, parsed identifiers, API keys, or personal data.

14. **Browser `localStorage`**
    - Stores only `bundle-crawler:lang` and `bundle-crawler:theme`.
    - Is accessed inside guarded `try/catch` blocks so blocked or unavailable storage causes non-persistent preferences rather than application failure.
    - Does not store pasted HTML or extracted identifiers.

15. **Browser Clipboard API**
    - Supplies pasted HTML to `app.js` when the user grants clipboard-read access.
    - Accepts visible result text from `utils.js` for copy operations.
    - Clipboard writes fall back to a temporary hidden textarea and `document.execCommand('copy')` when the modern API is unavailable or denied.

16. **Browser Download**
    - Receives serialized visible identifiers from `utils.js`.
    - Uses an in-memory `Blob`, a temporary object URL, and a synthetic anchor click to create TXT, CSV, or JSON files.
    - Revokes the object URL after initiating the download and sends no file to a remote service.

17. **`node:test` Suite**
    - Imports `parser.js` and its utility dependency directly under Node.js.
    - Verifies extraction, duplicate handling, escaped ampersands, minimum App Store ID length, source detection, and aggregate parsing.
    - Confirms that the extraction core remains independent of browser DOM APIs.

#### Relationships / Connections

1. **Static Host → `index.html`, CSS Assets, and Locale Dictionaries — serves**
   - Each arrow represents a normal static HTTP `GET` response.
   - The host has a one-to-many delivery relationship with application files: one deployment serves all shell, style, script, and locale resources.
   - There is no return arrow carrying user input because parsing does not occur on the host.

2. **`index.html` → `app.js` — loads as ES module**
   - The shell must load exactly one composition root.
   - `app.js` then resolves its static imports through the browser's ES module loader.

3. **`index.html` → CSS Assets — applies**
   - The three linked stylesheets collectively style one document.
   - Their order is meaningful: tokens are available before base and component rules consume them.

4. **User → HTML Input → `app.js` — supplies raw input**
   - A user may provide zero or more input documents over the lifetime of a page session.
   - Each parse operation consumes one complete string snapshot from the current input.
   - Empty trimmed input takes the clear/warning path and does not call the parser.

5. **`samples.js` → `app.js` — provides fixtures**
   - Either built-in sample may replace the current textarea value.
   - Loading a sample immediately invokes the normal parsing path, ensuring sample behavior is not implemented separately.

6. **`app.js` → `parser.js` — requests detection or parsing**
   - `detectSources` supports detection-only actions.
   - `parseAll` invokes both store extractors and detection, returning one aggregate result.
   - Calls are synchronous and remain in the browser's main thread.

7. **`parser.js` → `utils.js` — deduplicates**
   - Each extractor sends its raw match array to `uniqPreserveOrder` exactly once.
   - The helper returns a new array in which each ID occurs at most once and the first-seen sequence is retained.

8. **`parser.js` → `app.js` — returns `gp`, `as`, and `sources`**
   - `gp` and `as` each contain `allCount` and `uniq`.
   - `sources` contains independent `hasGP` and `hasAS` booleans.
   - Detection does not gate extraction; a document with no recognized signature is still scanned.

9. **`app.js` → `ui.js` — issues view commands**
   - The composition root passes parser results to `renderResults`, statuses to `setStatus`, and user interactions to view-specific functions.
   - `ui.js` does not call the parser, preventing a circular dependency.

10. **`ui.js` → `utils.js` — derives projections**
    - Every visible list is produced by case-insensitive filtering followed by optional locale-aware sorting.
    - The relationship is many-to-one over time: many render and export actions reuse the same pure helpers.

11. **`ui.js` → Result Cards → User — renders safe output**
    - IDs and messages flow outward as text.
    - The user can see zero or more unique IDs in each card.
    - No path exists from input markup to `innerHTML`, which blocks execution of scripts contained in pasted source.

12. **`app.js` ↔ `i18n.js` → Locale Dictionaries — localizes the application**
    - `app.js` initializes or changes a language; `i18n.js` returns translated strings and updates marked DOM nodes.
    - `i18n.js` may fetch the selected locale and English fallback once per page session, then reuse its in-memory cache.
    - A missing dictionary degrades to fallback strings or raw translation keys rather than aborting parsing.

13. **`i18n.js` ↔ `localStorage` — persists language**
    - The bidirectional arrow means the service reads a saved language during initialization and writes the validated current language after selection.
    - Unsupported stored language codes are discarded through fallback to English.

14. **`ui.js` ↔ `localStorage` — persists theme**
    - The view reads a prior theme or derives one from `prefers-color-scheme`.
    - Theme toggles write `light` or `dark`; storage failure is non-fatal.

15. **`app.js` ↔ Clipboard API — reads input**
    - The user must explicitly invoke paste and grant permission.
    - Clipboard text returns to `app.js`, which replaces the textarea and optionally triggers parsing.

16. **`utils.js` → Clipboard API — writes visible output**
    - Copy receives the current filtered and sorted text, not the hidden raw result set.
    - A Boolean completion result flows back through the caller so `app.js` can show success or empty/failure status.

17. **`utils.js` → Browser Download → User — exports visible output**
    - The selected format determines serialization and filename extension.
    - One action creates one file containing the complete visible list; no pagination or background upload occurs.

18. **`node:test` Suite → `parser.js` and `utils.js` — verifies contracts**
    - Tests import the same source modules used by the browser.
    - This connection enforces the architectural rule that core extraction cannot require `window`, `document`, storage, or network APIs.

#### Control Flow / Logic

##### Application Initialization

1. The browser obtains `index.html`, CSS, and `app.js` from the static host.
2. The ES module loader resolves `app.js` imports.
3. `initTheme()` restores a stored theme or derives the system preference.
4. `initI18n()` validates the stored language, fetches the same-origin dictionary, establishes English fallback data, and translates marked DOM nodes.
5. `app.js` binds input, parse, detection, sample, export, filter, sort, language, theme, and drag-and-drop handlers.
6. The page remains idle until the user supplies input or chooses a sample.

Localization completes before event binding so initial controls and statuses use a consistent dictionary. Storage errors do not block initialization.

##### Parsing Path

1. `app.js` reads a snapshot of the textarea.
2. Empty or whitespace-only input clears prior results and emits a warning.
3. Non-empty input enters `parseAll()`.
4. The Google Play extractor scans for detail URL paths and records package names.
5. The App Store extractor performs three conservative URL scans and records numeric IDs of at least six digits.
6. Each raw match list is deduplicated without changing first-seen order.
7. Source detection independently identifies Google Play and App Store signatures.
8. `parseAll()` returns both result records and detection flags.
9. `ui.js` replaces its raw state and derives visible lists through filter and sort settings.
10. Result cards are updated with `textContent`; the status identifies detected stores or warns about absent signatures or a potentially lazy-loaded Google Play list.

The parser deliberately exposes both raw and unique counts. Multiple App Store patterns can match one URL, so raw counts are diagnostic match counts rather than a count of distinct links.

##### Auto-Parse Path

1. Each textarea `input` event updates the character count.
2. A 400 ms trailing debounce cancels the previous timer and schedules a new parse.
3. When the user stops typing and auto-parse remains enabled, the normal parsing path runs once.

This delay reduces repeated full-document scans while a large source is actively changing.

##### Filter, Sort, Copy, and Download Path

1. Filter or sort changes call `applyView(kind)` for the affected store only.
2. The UI reads immutable raw identifiers, applies a case-insensitive substring filter, and then applies the selected sort mode.
3. Copy re-derives this same visible projection and writes newline-delimited text to the clipboard.
4. Download re-derives the projection, serializes it as TXT, CSV, or JSON, and creates a local browser download.

Re-deriving the projection prevents filters and sorts from destroying raw state and guarantees exports match what the user can see.

### Use Cases / Scenario Examples

#### Mixed Store Catalog

A user pastes HTML containing two repeated Google Play links and one App Store link. `parseAll()` reports the raw matches, returns each identifier once in first-seen order, sets both source flags to `true`, and causes both result cards to render during the same operation.

#### Localized Export

A user switches to Ukrainian, loads the Google Play sample, filters for `alpha`, and downloads JSON. Localization changes labels and statuses only; the parser's identifier data remains unchanged. The download contains the one visible matching package and never leaves the device before the browser saves it.

#### Missing Locale Resource

A deployment omits `locales/uk.json`. The selected dictionary fetch fails, `i18n.js` attempts to use English fallback data, and parsing remains available because extraction has no dependency on locale content.

#### Clipboard Permission Denied

A browser denies modern clipboard write access. `copyText()` attempts the temporary-textarea fallback. The result is returned as a Boolean so the application can present an accurate status without affecting parser state or initiating a network request.
