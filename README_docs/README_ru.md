[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## Краткое описание

Bundle IDs Parser — это автономная утилита без зависимостей, работающая непосредственно в браузере и извлекающая bundle ID Google Play (имена пакетов, например `com.example.app`) и числовые App ID App Store из исходного HTML страниц магазина. Вся обработка выполняется исключительно на стороне клиента: без сетевых запросов, без этапа сборки и без серверного компонента.

## Ключевые возможности

- Извлечение имён пакетов Google Play из URL вида `/store/apps/details?id=…`, включая корнево-относительные и HTML-экранированные варианты.
- Извлечение числовых App ID App Store из `apps.apple.com`, `itunes.apple.com` и deep-link схемы `itms-apps://`.
- Дедупликация с сохранением порядка и отдельные счётчики для сырых совпадений и уникальных ID.
- Фильтрация на лету, три режима сортировки, копирование в один клик и экспорт в `.txt`, `.csv` и `.json`.
- Автоматический разбор при вводе (debounce 400 мс), несколько способов ввода (вставка, загрузка файла, drag-and-drop), трёхъязычный интерфейс и светлая/тёмная тема.

## Быстрый старт / Установка

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

Затем откройте http://localhost:8000 в браузере. Подойдёт любой статический файловый сервер (например, `npx serve . -l 8000`); этап сборки и менеджер пакетов не требуются.

Запуск набора тестов:

```bash
node --test
```

Примечание: страница должна обслуживаться по HTTP(S); открытие `index.html` через `file://` не поддерживается.

## Требования

- Любой evergreen-браузер (Chrome/Edge 89+, Firefox 89+, Safari 15+).
- Node.js ≥ 18 — требуется только для запуска набора тестов (устанавливать зависимости не нужно).
- Python 3.7+ — опционально, для локального статического сервера.
- ~100 КБ дискового пространства; после загрузки страницы доступ к сети не требуется.
