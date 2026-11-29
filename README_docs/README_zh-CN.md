[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## 简介

Bundle IDs Parser 是一款零依赖、浏览器原生的实用工具，可从商店页面的原始 HTML 中提取 Google Play 应用包名（例如 `com.example.app`）和 App Store 数字 App ID。所有处理均在客户端完成——无网络请求、无需构建步骤、无服务器组件。

## 核心特性

- 从 `/store/apps/details?id=…` URL 中提取 Google Play 包名，支持根相对链接和 HTML 转义变体。
- 从 `apps.apple.com`、`itunes.apple.com` 以及 `itms-apps://` 深层链接方案中提取 App Store 数字 App ID。
- 保持出现顺序的去重机制，并分别统计原始匹配数和唯一 ID 数。
- 实时过滤、三种排序模式，以及一键复制或导出为 `.txt`、`.csv`、`.json`。
- 输入时自动解析（400 ms 防抖），支持多种输入方式（粘贴、文件上传、拖放），提供三语界面以及明/暗主题。

## 快速开始 / 安装

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

随后在浏览器中打开 http://localhost:8000。任何静态文件服务器均可（例如 `npx serve . -l 8000`）；无需构建步骤，也无需运行包管理器。

运行测试套件：

```bash
node --test
```

注意：页面必须通过 HTTP(S) 提供服务；不支持通过 `file://` 直接打开 `index.html`。

## 环境要求

- 任意现代浏览器（Chrome/Edge 89+、Firefox 89+、Safari 15+）。
- Node.js ≥ 18——仅用于运行测试套件（无需安装任何依赖）。
- Python 3.7+——可选，用于本地静态服务器。
- 约 100 KB 磁盘空间；页面加载后无需网络访问。
