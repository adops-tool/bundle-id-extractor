[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## Stručný popis

Bundle IDs Parser je nástroj nativní pro prohlížeč, zcela bez závislostí, který z nezpracovaného HTML kódu stránek obchodu extrahuje bundle ID služby Google Play (názvy balíčků, např. `com.example.app`) a číselná App ID služby App Store. Veškeré zpracování probíhá plně na straně klienta — bez síťových volání, bez kroku sestavení a bez serverové komponenty.

## Klíčové funkce

- Extrakce názvů balíčků Google Play z URL `/store/apps/details?id=…`, včetně variant relativních ke kořeni a HTML-escapovaných variant.
- Extrakce číselných App ID služby App Store z `apps.apple.com`, `itunes.apple.com` a deep-link schématu `itms-apps://`.
- Deduplikace se zachováním pořadí a samostatné čítače pro surové shody a jedinečná ID.
- Filtrování v reálném čase, tři režimy řazení a kopírování jedním kliknutím či export do `.txt`, `.csv` a `.json`.
- Automatické parsování při psaní (debounce 400 ms), více způsobů vstupu (vložení, nahrání souboru, drag-and-drop), tříjazyčné rozhraní a světlý/tmavý motiv.

## Rychlý start / Instalace

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

Poté otevřete v prohlížeči http://localhost:8000. Funguje libovolný statický souborový server (například `npx serve . -l 8000`); neexistuje krok sestavení ani správce balíčků, který by bylo nutné spustit.

Sada testů se spouští příkazem:

```bash
node --test
```

Poznámka: stránka musí být poskytována přes HTTP(S); otevření `index.html` přes `file://` není podporováno.

## Požadavky

- Libovolný evergreen prohlížeč (Chrome/Edge 89+, Firefox 89+, Safari 15+).
- Node.js ≥ 18 — vyžadován pouze ke spuštění sady testů (žádné závislosti k instalaci).
- Python 3.7+ — volitelně, pro lokální statický server.
- ~100 KB místa na disku; po načtení stránky není síťový přístup vyžadován.
