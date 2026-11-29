# Bundle IDs Parser API Reference

## Overview

Bundle IDs Parser is a zero-dependency, browser-native utility that extracts Google Play package names and App Store numeric application IDs from raw HTML. The project does **not** expose a server-side REST, GraphQL, or RPC parsing API: extraction runs locally through ES modules, and the HTTP surface consists only of static application resources.

### Base URLs

| Environment | Base URL | Status |
| --- | --- | --- |
| Production | `https://adops-tool.github.io/Google-Play-bundle-IDs/` | Public static deployment |
| Staging | Not provisioned | Use a local static server for pre-production validation |
| Local development | `http://localhost:8000/` | Recommended development origin |

All relative paths in this document resolve against one of these base URLs. Deployments hosted under another domain or subpath preserve the same relative route structure.

> **Important:** There is no HTTP endpoint that accepts HTML and returns parsed identifiers. Do not transmit page HTML to the production origin. Import `assets/js/parser.js` to process HTML locally.

## Authentication

No authentication is required. The static application does not accept bearer tokens, API keys, cookies, or OAuth 2.0 credentials.

A normal resource request may include an `Accept` header, but it must not include an `Authorization` header:

```http
GET /Google-Play-bundle-IDs/locales/en.json HTTP/1.1
Host: adops-tool.github.io
Accept: application/json
```

Sending credentials is unnecessary and does not unlock additional functionality.

## Endpoints

The routes below describe the complete public HTTP surface owned by the application. Availability of generic host-generated responses, such as a platform 404 page, is controlled by the static hosting provider.

### GET /

**Description:** Returns the single-page application shell when the project is deployed at its configured base path.

**Path Parameters & Query Parameters:**

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| None | — | No | This route defines no application parameters. Query strings are ignored by the application. |

**Request Body:** None. A request body is not supported for static `GET` resources.

**Responses:**

- `200 OK` — Returns the HTML application shell.
- `304 Not Modified` — The hosting layer may return this response after cache revalidation.
- `404 Not Found` — The project was deployed under a different base path or the deployment is unavailable.
- `500 Internal Server Error` — A hosting-platform failure; the application itself has no server runtime.

```html
<!doctype html>
<html lang="en" data-theme="light">
  <!-- Application shell; loads ./assets/js/app.js as an ES module. -->
</html>
```

### GET /index.html

**Description:** Returns the canonical HTML entry point. This resource is functionally equivalent to the base-path route.

**Path Parameters & Query Parameters:**

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| None | — | No | No path or query parameters are defined. |

**Request Body:** None.

**Responses:**

- `200 OK` — Returns `text/html` containing the application shell.
- `304 Not Modified` — The cached representation remains current.
- `404 Not Found` — `index.html` is absent from the deployment.
- `500 Internal Server Error` — The static host failed to serve the resource.

```html
<script type="module" src="./assets/js/app.js"></script>
```

### GET /bundle-crawler.html

**Description:** Returns the legacy compatibility entry point. The document redirects clients to `index.html` through both an HTML meta refresh and `location.replace()`.

**Path Parameters & Query Parameters:**

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| None | — | No | No application parameters are defined. |

**Request Body:** None.

**Responses:**

- `200 OK` — Returns the redirect document. The route does not issue an HTTP `3xx` response itself.
- `304 Not Modified` — The hosting layer may satisfy a conditional request from cache.
- `404 Not Found` — The legacy compatibility file was not deployed.
- `500 Internal Server Error` — The static host failed to serve the resource.

```html
<meta http-equiv="refresh" content="0; url=./index.html" />
<script>
  location.replace('./index.html');
</script>
```

### GET /locales/{lang}.json

**Description:** Returns a same-origin localization dictionary consumed by `assets/js/i18n.js`. English is the fallback locale.

**Path Parameters & Query Parameters:**

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `lang` | string enum | Yes | Locale code. Supported values: `en`, `ru`, and `uk`. |
| None | — | No | No query parameters are defined. |

**Request Body:** None.

**Responses:**

- `200 OK` — Returns a flat JSON object whose keys are stable translation identifiers and whose values are localized strings.
- `304 Not Modified` — The resource was successfully revalidated.
- `404 Not Found` — The locale is unsupported or its JSON file was not deployed.
- `500 Internal Server Error` — The static host failed to serve the locale.

The application catches locale-fetch failures. A failed selected locale falls back to the English dictionary when available and then to the untranslated key.

```json
{
  "app.title": "Parser: Google Play bundle IDs / App Store App IDs",
  "app.subtitle": "Paste a page's HTML and extract app IDs. Runs entirely in your browser, no server involved.",
  "actions.parse": "Parse",
  "source.gp": "Google Play",
  "source.as": "App Store"
}
```

### GET /assets/js/{module}.js

**Description:** Returns an unbundled JavaScript ES module. Modules are served as source without transpilation or minification.

**Path Parameters & Query Parameters:**

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `module` | string enum | Yes | One of `app`, `parser`, `utils`, `ui`, `i18n`, or `samples`. |
| None | — | No | No query parameters are defined. |

**Request Body:** None.

**Responses:**

- `200 OK` — Returns JavaScript with a JavaScript-compatible content type.
- `304 Not Modified` — The module was successfully revalidated.
- `404 Not Found` — The module name is invalid or the asset was not deployed.
- `500 Internal Server Error` — The static host failed to serve the module.

```js
export function parseAll(html) {
  const gp = extractGooglePlayBundleIds(html);
  const as = extractAppStoreAppIds(html);
  const sources = detectSources(html);
  return { gp, as, sources };
}
```

### GET /assets/css/{stylesheet}.css

**Description:** Returns an application stylesheet. CSS is delivered as authored without preprocessing.

**Path Parameters & Query Parameters:**

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `stylesheet` | string enum | Yes | One of `tokens`, `base`, or `components`. |
| None | — | No | No query parameters are defined. |

**Request Body:** None.

**Responses:**

- `200 OK` — Returns a CSS resource.
- `304 Not Modified` — The stylesheet was successfully revalidated.
- `404 Not Found` — The stylesheet name is invalid or the asset was not deployed.
- `500 Internal Server Error` — The static host failed to serve the stylesheet.

```css
:root {
  color-scheme: light;
  --accent: #0b6bcb;
}
```

### HTTP Error Semantics

The application has no JSON error envelope because it has no server-side request handlers. In particular:

- `400 Bad Request` is not generated by application code.
- `401 Unauthorized` and `403 Forbidden` are not part of the application contract because resources are public.
- `404 Not Found` is the expected response for an unknown static path or unsupported locale.
- `500 Internal Server Error` can only originate from the hosting platform.

Consumers must inspect the HTTP status and `Content-Type` before parsing a locale response as JSON.

## JavaScript Module API

### Importing the Parser

`parser.js` is DOM-free and is the supported programmatic entry point. It can be imported directly from a local checkout in Node.js, a browser module, a worker, or a bundler:

```js
import {
  detectSources,
  extractAppStoreAppIds,
  extractGooglePlayBundleIds,
  parseAll,
} from './assets/js/parser.js';
```

All parser functions are synchronous. They perform no network requests, do not mutate their input, and preserve first-seen order when deduplicating identifiers.

### `extractGooglePlayBundleIds(html)`

Extracts package names from URL paths matching `/store/apps/details?id=<package>`.

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `html` | string | Yes | Raw HTML or another string containing Google Play detail URLs. |

**Returns:** `ExtractionResult`

```json
{
  "allCount": 3,
  "uniq": [
    "com.example.alpha",
    "com.example.beta"
  ]
}
```

`allCount` includes duplicate matches. `uniq` contains the first occurrence of each identifier and accepts characters in the parser's `[a-zA-Z0-9._]+` capture class.

### `extractAppStoreAppIds(html)`

Extracts numeric App Store IDs of at least six digits from supported `apps.apple.com`, `itunes.apple.com`, and `itms-apps://` URLs.

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `html` | string | Yes | Raw HTML or another string containing supported App Store URLs. |

**Returns:** `ExtractionResult`

```json
{
  "allCount": 4,
  "uniq": [
    "123456789",
    "987654321"
  ]
}
```

A single web URL can match more than one extraction pattern. Consequently, `allCount` may exceed both the number of URLs and `uniq.length`; this is intentional. Numeric IDs are returned as strings.

### `detectSources(html)`

Performs a lightweight signature check for Google Play and App Store content. Detection is advisory and independent of extraction counts.

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `html` | string | Yes | Raw content to inspect. |

**Returns:** `SourceDetection`

```json
{
  "hasGP": true,
  "hasAS": false
}
```

### `parseAll(html)`

Runs both extractors and source detection in one call. This is the preferred high-level entry point.

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `html` | string | Yes | Raw store-page HTML. |

**Returns:** `ParseResult`

```json
{
  "gp": {
    "allCount": 2,
    "uniq": ["com.example.app"]
  },
  "as": {
    "allCount": 2,
    "uniq": ["123456789"]
  },
  "sources": {
    "hasGP": true,
    "hasAS": true
  }
}
```

### Data Types

```ts
interface ExtractionResult {
  allCount: number;
  uniq: string[];
}

interface SourceDetection {
  hasGP: boolean;
  hasAS: boolean;
}

interface ParseResult {
  gp: ExtractionResult;
  as: ExtractionResult;
  sources: SourceDetection;
}
```

### Utility Exports

The DOM-free helpers below are exported from `assets/js/utils.js` and can be composed with parser results.

| Export | Signature | Behavior |
| --- | --- | --- |
| `uniqPreserveOrder` | `(values: unknown[]) => unknown[]` | Removes duplicates using `Set` equality while retaining first-seen order. |
| `debounce` | `(fn: Function, wait: number) => Function` | Returns a trailing-edge debounced wrapper. |
| `filterIds` | `(ids: string[], query: string) => string[]` | Applies a trimmed, case-insensitive substring filter and returns a new array. |
| `sortIds` | `(ids: string[], mode: 'found' \| 'az' \| 'za') => string[]` | Returns a non-mutating copy in source, ascending, or descending order. Unknown modes behave as `found`. |
| `formatExport` | `(ids: string[], format: 'txt' \| 'csv' \| 'json') => string` | Serializes IDs. Unknown formats fall back to newline-delimited text. |

```js
import { filterIds, formatExport, sortIds } from './assets/js/utils.js';

const ids = ['com.zeta.app', 'com.alpha.app'];
const visible = sortIds(filterIds(ids, 'app'), 'az');
const json = formatExport(visible, 'json');
```

The remaining exports from `utils.js` are browser adapters:

| Export | Signature | Browser effect |
| --- | --- | --- |
| `$` | `(id: string) => HTMLElement \| null` | Resolves an element through `document.getElementById`. |
| `copyText` | `(text: string) => Promise<boolean>` | Writes non-empty text through the Clipboard API, then falls back to `document.execCommand('copy')`. |
| `downloadText` | `(text: string, filename: string) => boolean` | Creates a text `Blob`, triggers an object-URL download, and revokes the URL. |

### Browser-Internal Modules

`assets/js/i18n.js` and `assets/js/ui.js` expose named functions so application modules can compose them. They are browser-coupled implementation interfaces rather than a versioned public SDK.

| Module | Exports |
| --- | --- |
| `i18n.js` | `getLang`, `getSupportedLangs`, `loadLocale`, `t`, `applyI18n`, `setLang`, `initI18n` |
| `ui.js` | `setStatus`, `showToast`, `updateCharCount`, `getVisibleIds`, `getVisibleText`, `applyView`, `renderResults`, `clearResults`, `initTheme`, `toggleTheme` |
| `samples.js` | `SAMPLE_GP`, `SAMPLE_AS` |

Consumers of these interfaces must provide the DOM IDs defined by `index.html`, browser storage APIs where applicable, and same-origin locale resources.

## Rate Limiting & Pagination

The project enforces no application-level rate limit. Parsing is synchronous and local, so throughput is constrained by the caller's CPU, memory, input size, and browser main-thread budget. The file-upload interface rejects files larger than 10 MB; direct function calls do not impose that UI-level limit.

The static hosting provider may independently apply abuse prevention, bandwidth quotas, or cache policies. Those controls are not part of this application's API contract.

Pagination is not applicable. `parseAll()` scans the complete input and returns every unique match in one result. Callers processing many files should paginate or batch their own file list and merge results with `uniqPreserveOrder()`.
