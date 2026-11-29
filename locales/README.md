# Locales — переводы страницы / Page translations

Все переводы интерфейса лежат **в отдельной папке `locales/`** — по одному JSON-файлу на язык. Это единственный источник правды для `data-i18n` ключей в `index.html`.

All UI translations live **in the dedicated `locales/` folder** — one flat JSON file per language. This is the single source of truth for every `data-i18n` key used in `index.html` and resolved via `t(key)` in `assets/js/i18n.js`.

---

## Структура / Structure

```text
locales/
├── README.md        # этот файл / this file
├── manifest.json    # реестр поддерживаемых языков / registry of supported languages
├── en.json          # English — fallback, source of truth (77 keys)
├── de.json          # Deutsch
├── fr.json          # Français
├── es.json          # Español
├── pt.json          # Português
├── ja.json          # 日本語
├── zh-CN.json       # 中文（简体）
├── ru.json          # Русский
├── uk.json          # Українська
├── kk.json          # Қазақша
├── nl.json          # Nederlands
├── pl.json          # Polski
├── cs.json          # Čeština
└── sv.json          # Svenska
```

- **14 языков** на данный момент — `SUPPORTED` в `assets/js/i18n.js` должен совпадать со списком файлов.
- **14 languages** at the moment — `SUPPORTED` in `assets/js/i18n.js` must match the file list.
- Формат — плоский JSON: ключи вида `section.key`, значения — строки с плейсхолдерами `{name}`.
- Format — flat JSON: dot-delimited `section.key` → string, placeholders like `{count}` preserved verbatim.

---

## Контракт ключей / Key contract

Все файлы содержат **одинаковый набор ключей** (копируйте из `en.json`). Не переименовывайте ключи — только значения.

All files must expose the **same key set** (copy from `en.json`). Never rename keys — translate only values.

Плейсхолдеры, которые нельзя трогать:

Placeholders that must stay intact:

`{count}` `{all}` `{uniq}` `{shown}` `{total}` `{sources}` `{query}` `{file}` `{name}` `{source}`

Пример:

```json
{
  "status.detected": "Extracted {total} unique IDs ({sources}).",
  "input.charCount": "{count} chars"
}
```

`assets/js/i18n.js » t(key, vars)` делает `replaceAll('{name}', value)` — удалённый плейсхолдер отобразится буквально.

`assets/js/i18n.js » t(key, vars)` does plain `replaceAll('{name}', value)` — a removed placeholder renders literally.

---

## Как добавить новый язык / Adding a new language

### 1. Скопируйте эталон / Copy the source bundle

```bash
cp locales/en.json locales/it.json
# переведите значения в it.json, ключи не трогайте
# translate values in it.json, leave keys untouched
```

### 2. Зарегистрируйте код / Register the code

`assets/js/i18n.js`:

```js
export const SUPPORTED = ['cs','de','en','es','fr','ja','kk','nl','pl','pt','ru','sv','uk','zh-CN','it'];
export const LANGUAGES = {
  // ...
  'it': { name: 'Italian', native: 'Italiano', flag: '🇮🇹' },
}
```

### 3. Добавьте опцию в селектор / Add the selector option

`index.html`:

```html
<option value="it">Italiano</option>
```

### 4. Обновите реестр / Update the registry

`locales/manifest.json` — добавьте запись в `languages[]`.

Add an entry to `languages[]` in `locales/manifest.json`.

### 5. Проверьте / Validate

```bash
node -e "JSON.parse(require('fs').readFileSync('locales/it.json','utf8'))"
node --test   # существующие тесты не ломаются
```

---

## Загрузка и фолбэк / Loading & fallback

- `i18n.js` грузит `./locales/{lang}.json` через `fetch` с кешем `Map`.
- `SUPPORTED` — allow-list; неизвестный код → `FALLBACK = 'en'`.
- `normalizeLang()` понимает `en-US` → `en`, `zh-CN` → `zh-CN`, `pt-BR` → `pt`, регистронезависимо.
- `detectInitialLang()` порядок: `localStorage` → `navigator.languages` → `navigator.language` → `en`.
- Фолбэк цепочка в `t()`: `dict[key] ?? fallbackDict[key] ?? BUILTIN_EN[key] ?? key` — никогда не пустой элемент.

- `i18n.js` fetches `./locales/{lang}.json` with an in-memory `Map` cache.
- `SUPPORTED` is the allow-list; unknown code → `FALLBACK = 'en'`.
- `normalizeLang()` understands `en-US` → `en`, `zh-CN` → `zh-CN`, `pt-BR` → `pt`, case-insensitive.
- `detectInitialLang()` order: `localStorage` → `navigator.languages` → `navigator.language` → `en`.
- Fallback chain in `t()`: `dict[key] ?? fallbackDict[key] ?? BUILTIN_EN[key] ?? key` — never a blank element.

---

## Связанные файлы / Related files

- `assets/js/i18n.js` — загрузка, `t()`, `applyI18n()`, `setLang()`, `initI18n()`, `normalizeLang()`, `resolveLang()`
- `assets/js/ui.js` — вызывает `t()` для статусов, мета-строк, тостов
- `assets/js/app.js` — биндит `#langSelect`, вызывает `setLang()` и `syncThemeControl()`
- `index.html` — все строки через `data-i18n`, `data-i18n-placeholder`, `data-i18n-title`, `data-i18n-aria-label`

См. также: `README.md » Configuration » Exhaustive i18n Key Tables` и `docs/TECHNICAL-SPECIFICATION.md`.
