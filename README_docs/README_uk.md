[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## Короткий опис

Bundle IDs Parser — це утиліта без залежностей, що працює безпосередньо в браузері та видобуває bundle ID Google Play (назви пакетів, наприклад `com.example.app`) і числові App ID App Store із сирого HTML сторінок магазину. Уся обробка виконується виключно на боці клієнта: без мережевих запитів, без етапу збірки та без серверного компонента.

## Ключові можливості

- Видобування назв пакетів Google Play з URL виду `/store/apps/details?id=…`, включно з коренево-відносними та HTML-екранованими варіантами.
- Видобування числових App ID App Store з `apps.apple.com`, `itunes.apple.com` та deep-link схеми `itms-apps://`.
- Дедуплікація зі збереженням порядку та окремі лічильники для сирих збігів і унікальних ID.
- Фільтрація на льоту, три режими сортування, копіювання в один клік та експорт у `.txt`, `.csv` і `.json`.
- Автоматичний розбір під час введення (debounce 400 мс), кілька способів вводу (вставлення, завантаження файлу, drag-and-drop), трилінгвальний інтерфейс і світла/темна тема.

## Швидкий старт / Встановлення

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

Потім відкрийте http://localhost:8000 у браузері. Підійде будь-який статичний файловий сервер (наприклад, `npx serve . -l 8000`); етап збірки та менеджер пакетів не потрібні.

Запуск набору тестів:

```bash
node --test
```

Примітка: сторінка має обслуговуватися через HTTP(S); відкриття `index.html` через `file://` не підтримується.

## Вимоги

- Будь-який evergreen-браузер (Chrome/Edge 89+, Firefox 89+, Safari 15+).
- Node.js ≥ 18 — потрібен лише для запуску набору тестів (встановлювати залежності не потрібно).
- Python 3.7+ — опціонально, для локального статичного сервера.
- ~100 КБ дискового простору; після завантаження сторінки доступ до мережі не потрібен.
