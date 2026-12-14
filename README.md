# med-000.dev

Riki Maeda のポートフォリオサイト。

## 技術スタック

| 分野 | 使用技術 |
| --- | --- |
| フレームワーク | [SvelteKit 3](https://svelte.dev/docs/kit) / [Svelte 5](https://svelte.dev/)（runes） |
| 言語 | TypeScript |
| ビルド | Vite 8 / pnpm |
| ホスティング | Cloudflare（`@sveltejs/adapter-cloudflare`） |
| コンテンツ管理 | Markdown + frontmatter（`marked` / `yaml`） |
| 画像生成 | `@resvg/resvg-js`（記事カバーをビルド時に生成） |
| 画像配信 | Cloudflare R2（`PUBLIC_R2_BASE_URL`） |
| タイポグラフィ | @fontsource（Space Grotesk / Michroma） |
| 表現 | Canvas 2D（星空・ポインターグロー）、CSS アニメーション、ライト/ダークテーマ |
| 動作環境 | Node.js 24 |

主な構成は次のとおりです。

- トップ、About、Work、Article、Background を SvelteKit のルーティングで構成しています。
- Work・Article・Background のコンテンツは Markdown の frontmatter で管理し、`/work/[slug]`、`/article/[slug]` の動的ルートで表示します。
- 記事カバー画像は `pnpm dev` / `pnpm build` 時に `scripts/generate-article-covers.mjs` が生成します。
- GitHub のコントリビューションはサーバーエンドポイント（`src/routes/contributions/+server.ts`）経由で取得し、1時間キャッシュします。
- 画像などの静的アセットは Cloudflare R2 から配信できます（未設定時はローカルの `static/` を使用）。

## ローカル開発

SvelteKit、TypeScript、Cloudflare アダプターを使用しています。
プロジェクトのルートで、初回は次のコマンドを実行します。

```sh
nvm install
corepack enable pnpm
pnpm install
```

開発サーバーを起動するには、新しいターミナルで次のコマンドを実行します。

```sh
nvm use
pnpm dev --open
```

`.nvmrc` で Node.js 24、`package.json` で pnpm のバージョンを指定しています。nvm を使わない場合は Node.js 24 を用意し、`nvm` の行を省略してください。

通常は http://localhost:5173/ が開きます。ポートが使用中の場合はターミナルに表示された URL を確認してください。
トップページは `src/routes/+page.svelte` です。保存するとブラウザに反映されます。停止するには Ctrl+C を押します。

- `pnpm check` で型チェック
- `pnpm build` で本番用ビルド

## 記事の追加

`src/article/` に `slug.md` を追加し、先頭に次のメタデータを書きます。ファイル名が記事URLの `/article/slug` になります。
各フォルダの `_template.md` をコピーして名前と内容を変更しても追加できます。`_` で始まるMarkdownファイルは表示・画像生成の対象外です。

```md
---
title: 記事のタイトル
date: '2026-12-14'
author: Riki Maeda
summary: 共有時や一覧に表示する短い説明。
---

ここからMarkdownで本文を書きます。
```

`pnpm dev` と `pnpm build` の開始時に、タイトルと著者名を使った1200×630pxのPNGが `static/previews/articles/` に生成されます。`author` を省略した場合は `Riki Maeda` になります。開発サーバー起動中に記事を追加・改題した場合は `pnpm covers` で画像を更新してください。記事ページはこの画像を `og:image` と `twitter:image` に指定します。

外部記事も同じフォルダのMarkdownで管理します。frontmatterに外部URLの`href`を指定すると、一覧から外部サイトへ移動します。`image`を省略した場合は、`pnpm dev` / `pnpm build` 時に外部ページの`og:image`（なければ`twitter:image`）を取得してサムネイルとして保存します。取得に失敗した場合はタイトルからカバー画像を生成します。

トップページと記事一覧にはfrontmatterの値だけを表示します。Markdown本文は記事詳細ページを開いたときに表示します。

## 外部画像配信 (Cloudflare R2)

`static/` は `.gitignore` 対象です。画像アセットを Cloudflare R2 で配信する場合は、環境変数 `PUBLIC_R2_BASE_URL`（例: `https://assets.med-000.dev`）に R2 の公開 URL を設定してください（`.env.example` を参照）。`/previews/...` や `/stack/...` などの相対パスが自動的に `${PUBLIC_R2_BASE_URL}/...` に解決されます。また、記事・作品の frontmatter の `image:` に直接 `https://...` の R2 URL を書くこともできます。

## Work の追加

`src/work/` にMarkdownファイルを追加します。右端に表示する独立リンクは `github`、`zenn`、`qiita`、`other` にURLを書きます。カード全体をクリックしたときの遷移先は `href` で指定し（基本は成果物のサイト。`github` 等と重複しても構いません）、省略すると `/work/ファイル名` の詳細ページへ移動して frontmatter 以降の Markdown 本文を表示します。
トップページと作品一覧にはfrontmatterの値だけを表示します。

```md
---
title: 作品名
date: '2026-12-14'
summary: 一覧に表示する説明。
tags: [Go, WebRTC]
image: https://assets.med-000.dev/previews/example.png
alt: 作品の画面
href: https://example.com/
github: https://github.com/example/repo
---


作品の詳細をMarkdownで書けます。
```

`github`、`zenn`、`qiita`、`other` は必要なものだけ指定します。値は `http(s)://` で始まるURLにしてください。指定した数だけアイコンが表示されます。

## Background の追加

`src/background/` にMarkdownファイルを追加します。**frontmatterだけを読み込みます**。本文は不要です。

```md
---
date: '2026-12'
icon: 🌐
tags: [Go, Docker]
title: 経歴の見出し
summary: 経歴の説明。
---
```
