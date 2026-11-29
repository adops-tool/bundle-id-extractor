[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## Description courte

Bundle IDs Parser est un utilitaire natif du navigateur, sans aucune dépendance, qui extrait les bundle IDs Google Play (noms de package, par exemple `com.example.app`) et les App ID numériques de l'App Store à partir du HTML brut des pages de boutique. Tout le traitement s'effectue intégralement côté client — aucun appel réseau, aucune étape de build et aucun composant serveur.

## Caractéristiques principales

- Extraction des noms de package Google Play depuis les URL `/store/apps/details?id=…`, y compris les variantes relatives à la racine et échappées en HTML.
- Extraction des App ID numériques App Store depuis `apps.apple.com`, `itunes.apple.com` et le schéma de deep-link `itms-apps://`.
- Déduplication préservant l'ordre, avec des compteurs distincts pour les correspondances brutes et les ID uniques.
- Filtrage en direct, trois modes de tri, copie en un clic ou exportation aux formats `.txt`, `.csv` et `.json`.
- Analyse automatique à la saisie (debounce de 400 ms), plusieurs modes d'entrée (collage, import de fichier, glisser-déposer), interface trilingue et thème clair/sombre.

## Démarrage rapide / Installation

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

Ouvrez ensuite http://localhost:8000 dans un navigateur. Tout serveur de fichiers statiques convient (par exemple `npx serve . -l 8000`) ; aucune étape de build ni gestionnaire de paquets n'est requis.

Exécutez la suite de tests avec :

```bash
node --test
```

Remarque : la page doit être servie via HTTP(S) ; l'ouverture d'`index.html` via `file://` n'est pas prise en charge.

## Prérequis

- Tout navigateur evergreen (Chrome/Edge 89+, Firefox 89+, Safari 15+).
- Node.js ≥ 18 — requis uniquement pour exécuter la suite de tests (aucune dépendance à installer).
- Python 3.7+ — facultatif, pour le serveur statique local.
- ~100 Ko d'espace disque ; aucun accès réseau requis après le chargement de la page.
