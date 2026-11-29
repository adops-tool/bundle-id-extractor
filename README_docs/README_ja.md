[English](../README.md) | [中文](README_zh-CN.md) | [Español](README_es.md) | [Français](README_fr.md) | [Português](README_pt.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Deutsch](README_de.md) | [Українська](README_uk.md) | [Polski](README_pl.md) | [Nederlands](README_nl.md) | [Қазақша](README_kk.md) | [Svenska](README_sv.md) | [Čeština](README_cs.md)

---

# Bundle IDs Parser

## 概要

Bundle IDs Parser は依存関係を持たないブラウザネイティブのユーティリティで、ストアページの生の HTML から Google Play のバンドル ID（パッケージ名、例: `com.example.app`）と App Store の数値 App ID を抽出します。すべての処理は完全にクライアント側で実行されます — ネットワーク通信、ビルド工程、サーバーコンポーネントは一切必要ありません。

## 主な機能

- `/store/apps/details?id=…` 形式の URL から Google Play のパッケージ名を抽出（ルート相対リンクおよび HTML エスケープ変種を含む）。
- `apps.apple.com`、`itunes.apple.com`、および `itms-apps://` ディープリンクスキームから App Store の数値 App ID を抽出。
- 出現順を保持した重複排除と、生の一致数・一意 ID 数を別々にカウントするデュアルカウンタ。
- ライブフィルタ、3 種類のソートモード、ワンクリックでのコピーおよび `.txt`、`.csv`、`.json` へのエクスポート。
- 入力時の自動解析（400 ms のデバウンス）、複数の入力方法（貼り付け、ファイルアップロード、ドラッグ＆ドロップ）、三言語 UI とライト／ダークテーマ。

## クイックスタート / インストール

```bash
git clone https://github.com/adops-tool/Google-Play-bundle-IDs.git
cd Google-Play-bundle-IDs
python3 -m http.server 8000
```

その後、ブラウザで http://localhost:8000 を開いてください。任意の静的ファイルサーバーで動作します（例: `npx serve . -l 8000`）。ビルド工程もパッケージのインストールも不要です。

テストスイートの実行:

```bash
node --test
```

注意: ページは HTTP(S) 経由で配信する必要があります。`index.html` を `file://` で直接開くことはサポートされていません。

## 動作要件

- モダンなブラウザ（Chrome/Edge 89+、Firefox 89+、Safari 15+）。
- Node.js ≥ 18 — テストスイートの実行にのみ必要です（依存関係のインストールは不要）。
- Python 3.7+ — 任意、ローカルの静的サーバー用。
- ディスク容量 約 100 KB。ページ読み込み後のネットワークアクセスは不要です。
