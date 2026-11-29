[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## Descripción breve

Bundle IDs Parser es una utilidad nativa del navegador y sin dependencias que extrae los bundle IDs de Google Play (nombres de paquete, por ejemplo `com.example.app`) y los App ID numéricos de App Store a partir del HTML sin procesar de las páginas de tienda. Todo el procesamiento se ejecuta íntegramente en el cliente: sin llamadas de red, sin paso de compilación y sin componente de servidor.

## Características principales

- Extrae nombres de paquete de Google Play desde URLs `/store/apps/details?id=…`, incluidas variantes relativas a la raíz y escapadas en HTML.
- Extrae App ID numéricos de App Store desde `apps.apple.com`, `itunes.apple.com` y el esquema de deep-link `itms-apps://`.
- Deduplicación que preserva el orden, con contadores independientes para coincidencias en bruto e IDs únicos.
- Filtrado en vivo, tres modos de ordenación y copia con un clic o exportación a `.txt`, `.csv` y `.json`.
- Autoanálisis al escribir (debounce de 400 ms), múltiples métodos de entrada (pegar, subir archivo, arrastrar y soltar), interfaz trilingüe y tema claro/oscuro.

## Inicio rápido / Instalación

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

A continuación, abra http://localhost:8000 en un navegador. Cualquier servidor de archivos estáticos funciona (por ejemplo, `npx serve . -l 8000`); no hay paso de compilación ni gestor de paquetes que ejecutar.

Ejecute la suite de pruebas con:

```bash
node --test
```

Nota: la página debe servirse por HTTP(S); no se admite abrir `index.html` mediante `file://`.

## Requisitos

- Cualquier navegador evergreen (Chrome/Edge 89+, Firefox 89+, Safari 15+).
- Node.js ≥ 18 — necesario únicamente para ejecutar la suite de pruebas (no hay dependencias que instalar).
- Python 3.7+ — opcional, para el servidor estático local.
- ~100 KB de espacio en disco; no se requiere acceso a la red tras la carga de la página.
