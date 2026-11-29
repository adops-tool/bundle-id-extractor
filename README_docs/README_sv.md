[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## Kort beskrivning

Bundle IDs Parser är ett beroendefritt, webbläsarinbyggt verktyg som extraherar Google Play-bundle-ID:n (paketnamn som `com.example.app`) och App Store:s numeriska app-ID:n från rå HTML-kod från butikssidor. All bearbetning sker helt på klientsidan — inga nätverksanrop, inget byggsteg och ingen serverkomponent.

## Huvudfunktioner

- Extraherar Google Play-paketnamn från URL:er av typen `/store/apps/details?id=…`, inklusive rotrelativa och HTML-escaped varianter.
- Extraherar App Store:s numeriska app-ID:n från `apps.apple.com`, `itunes.apple.com` och deep-link-schemat `itms-apps://`.
- Deduplicering med bevarad ordning, med separata räknare för råa träffar och unika ID:n.
- Filtrering i realtid, tre sorteringslägen samt kopiering med ett klick eller export till `.txt`, `.csv` och `.json`.
- Automatisk parsning vid inmatning (400 ms debounce), flera inmatningsmetoder (klistra in, filuppladdning, dra och släpp), ett trespråkigt gränssnitt och ett ljust/mörkt tema.

## Snabbstart / Installation

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

Öppna sedan http://localhost:8000 i en webbläsare. Valfri statisk filserver fungerar (till exempel `npx serve . -l 8000`); det finns inget byggsteg och ingen pakethanterare att köra.

Kör testsviten med:

```bash
node --test
```

Obs: sidan måste serveras över HTTP(S); att öppna `index.html` via `file://` stöds inte.

## Krav

- En modern evergreen-webbläsare (Chrome/Edge 89+, Firefox 89+, Safari 15+).
- Node.js ≥ 18 — krävs endast för att köra testsviten (inga beroenden att installera).
- Python 3.7+ — valfritt, för den lokala statiska servern.
- ~100 KB diskutrymme; ingen nätverksåtkomst krävs efter att sidan har laddats.
