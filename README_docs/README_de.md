[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## Kurzbeschreibung

Bundle IDs Parser ist ein abhängigkeitsfreies, browsernatives Utility, das Google-Play-Bundle-IDs (Paketnamen wie `com.example.app`) und numerische App-Store-App-IDs aus dem rohen HTML von Store-Seiten extrahiert. Die gesamte Verarbeitung erfolgt vollständig clientseitig — ohne Netzwerkaufrufe, ohne Build-Schritt und ohne Serverkomponente.

## Hauptmerkmale

- Extraktion von Google-Play-Paketnamen aus URLs der Form `/store/apps/details?id=…`, einschließlich wurzelrelativer und HTML-escapter Varianten.
- Extraktion numerischer App-Store-App-IDs aus `apps.apple.com`, `itunes.apple.com` und dem Deep-Link-Schema `itms-apps://`.
- Reihenfolgeerhaltende Deduplizierung mit getrennten Zählern für Rohtreffer und eindeutige IDs.
- Live-Filterung, drei Sortiermodi sowie Ein-Klick-Kopieren und Export nach `.txt`, `.csv` und `.json`.
- Automatisches Parsen bei Eingabe (400 ms Debounce), mehrere Eingabewege (Einfügen, Datei-Upload, Drag-and-drop), dreisprachige Oberfläche und helles/dunkles Design.

## Schnellstart / Installation

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

Anschließend http://localhost:8000 im Browser öffnen. Jeder statische Dateiserver funktioniert (z. B. `npx serve . -l 8000`); es gibt keinen Build-Schritt und keinen Paketmanager auszuführen.

Die Testsuite wird ausgeführt mit:

```bash
node --test
```

Hinweis: Die Seite muss über HTTP(S) ausgeliefert werden; das direkte Öffnen von `index.html` via `file://` wird nicht unterstützt.

## Voraussetzungen

- Ein Evergreen-Browser (Chrome/Edge 89+, Firefox 89+, Safari 15+).
- Node.js ≥ 18 — nur zum Ausführen der Testsuite erforderlich (keine Abhängigkeiten zu installieren).
- Python 3.7+ — optional, für den lokalen statischen Server.
- ~100 KB Festplattenspeicher; nach dem Laden der Seite ist kein Netzwerkzugriff erforderlich.
