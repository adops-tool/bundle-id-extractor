[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## Descrição breve

O Bundle IDs Parser é um utilitário nativo do navegador, sem dependências, que extrai bundle IDs do Google Play (nomes de pacote, por exemplo `com.example.app`) e App IDs numéricos da App Store a partir do HTML bruto das páginas de loja. Todo o processamento ocorre integralmente no lado do cliente — sem chamadas de rede, sem etapa de build e sem componente de servidor.

## Principais recursos

- Extrai nomes de pacote do Google Play a partir de URLs `/store/apps/details?id=…`, incluindo variantes relativas à raiz e escapadas em HTML.
- Extrai App IDs numéricos da App Store a partir de `apps.apple.com`, `itunes.apple.com` e do esquema de deep-link `itms-apps://`.
- Deduplicação com preservação de ordem, com contadores separados para correspondências brutas e IDs únicos.
- Filtragem ao vivo, três modos de ordenação e cópia com um clique ou exportação para `.txt`, `.csv` e `.json`.
- Autoanálise durante a digitação (debounce de 400 ms), múltiplos métodos de entrada (colar, upload de arquivo, arrastar e soltar), interface trilíngue e tema claro/escuro.

## Início rápido / Instalação

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

Em seguida, abra http://localhost:8000 no navegador. Qualquer servidor de arquivos estáticos funciona (por exemplo, `npx serve . -l 8000`); não há etapa de build nem gerenciador de pacotes para executar.

Execute a suíte de testes com:

```bash
node --test
```

Observação: a página deve ser servida via HTTP(S); não há suporte para abrir `index.html` via `file://`.

## Requisitos

- Qualquer navegador evergreen (Chrome/Edge 89+, Firefox 89+, Safari 15+).
- Node.js ≥ 18 — necessário apenas para executar a suíte de testes (não há dependências para instalar).
- Python 3.7+ — opcional, para o servidor estático local.
- ~100 KB de espaço em disco; nenhum acesso à rede é necessário após o carregamento da página.
