[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## Korte beschrijving

Bundle IDs Parser is een afhankelijkheidsvrije, browser-native utility die Google Play-bundle-ID's (pakketnamen zoals `com.example.app`) en numerieke App Store-app-ID's uit de ruwe HTML van storepagina's extraheert. Alle verwerking vindt volledig aan de clientzijde plaats — geen netwerkoproepen, geen buildstap en geen servercomponent.

## Belangrijkste functies

- Extraheert Google Play-pakketnamen uit URL's van het type `/store/apps/details?id=…`, inclusief root-relatieve en HTML-ge-escapete varianten.
- Extraheert numerieke App Store-app-ID's uit `apps.apple.com`, `itunes.apple.com` en het deep-link-schema `itms-apps://`.
- Deduplicatie met behoud van volgorde, met afzonderlijke tellers voor ruwe overeenkomsten en unieke ID's.
- Live filteren, drie sorteermodi en kopiëren met één klik of exporteren naar `.txt`, `.csv` en `.json`.
- Automatisch parsen tijdens het typen (debounce van 400 ms), meerdere invoermethoden (plakken, bestand uploaden, slepen en neerzetten), een drietalige interface en een licht/donker thema.

## Snel starten / Installatie

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

Open vervolgens http://localhost:8000 in een browser. Elke statische bestandsserver werkt (bijvoorbeeld `npx serve . -l 8000`); er is geen buildstap en er hoeft geen pakketbeheerder te worden uitgevoerd.

Voer de testsuite uit met:

```bash
node --test
```

Opmerking: de pagina moet via HTTP(S) worden geserveerd; het openen van `index.html` via `file://` wordt niet ondersteund.

## Vereisten

- Elke evergreen browser (Chrome/Edge 89+, Firefox 89+, Safari 15+).
- Node.js ≥ 18 — alleen vereist om de testsuite uit te voeren (geen afhankelijkheden om te installeren).
- Python 3.7+ — optioneel, voor de lokale statische server.
- ~100 KB schijfruimte; geen netwerktoegang vereist na het laden van de pagina.
