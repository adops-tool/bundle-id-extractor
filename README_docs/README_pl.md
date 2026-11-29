[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## Krótki opis

Bundle IDs Parser to narzędzie natywne dla przeglądarki, bez zależności, które wyodrębnia identyfikatory bundle Google Play (nazwy pakietów, np. `com.example.app`) oraz numeryczne identyfikatory App ID z App Store z surowego kodu HTML stron sklepu. Całe przetwarzanie odbywa się w całości po stronie klienta — bez wywołań sieciowych, bez kroku budowania i bez komponentu serwerowego.

## Kluczowe funkcje

- Wyodrębnianie nazw pakietów Google Play z adresów URL `/store/apps/details?id=…`, w tym wariantów względnych względem katalogu głównego i escaped w HTML.
- Wyodrębnianie numerycznych identyfikatorów App ID z App Store z `apps.apple.com`, `itunes.apple.com` oraz schematu deep-link `itms-apps://`.
- Deduplikacja z zachowaniem kolejności, z osobnymi licznikami dla surowych dopasowań i unikalnych identyfikatorów.
- Filtrowanie na żywo, trzy tryby sortowania oraz kopiowanie jednym kliknięciem i eksport do `.txt`, `.csv` i `.json`.
- Automatyczna analiza podczas wpisywania (debounce 400 ms), wiele metod wprowadzania danych (wklejanie, przesyłanie pliku, drag-and-drop), interfejs w trzech językach i motyw jasny/ciemny.

## Szybki start / Instalacja

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

Następnie otwórz http://localhost:8000 w przeglądarce. Dowolny serwer plików statycznych działa (np. `npx serve . -l 8000`); nie ma kroku budowania ani menedżera pakietów do uruchomienia.

Uruchomienie zestawu testów:

```bash
node --test
```

Uwaga: strona musi być serwowana przez HTTP(S); otwieranie `index.html` przez `file://` nie jest obsługiwane.

## Wymagania

- Dowolna przeglądarka evergreen (Chrome/Edge 89+, Firefox 89+, Safari 15+).
- Node.js ≥ 18 — wymagany wyłącznie do uruchomienia zestawu testów (brak zależności do zainstalowania).
- Python 3.7+ — opcjonalnie, do lokalnego serwera statycznego.
- ~100 KB miejsca na dysku; dostęp do sieci nie jest wymagany po załadowaniu strony.
