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

`pnpm dev` と `pnpm build` の開始時に、タイトルと著者名を使った1200×630pxのPNGが `static/generated/covers/` に生成されます。`author` を省略した場合は `Riki Maeda` になります。開発サーバー起動中に記事を追加・改題した場合は `pnpm covers` で画像を更新してください。記事ページはこの画像を `og:image` と `twitter:image` に指定します。

外部記事はfrontmatterに `href` を指定します。`image` を省略すると、開発サーバー起動時とビルド時にリンク先の `og:image` または `twitter:image` のHTTPS URLを取得し、一覧から直接参照します。URLの取得や画像の読み込みに失敗すると、タイトルから生成したカバーを表示します。生成したカバーはサイトに同梱し、R2への転送は不要です。

トップページと記事一覧にはfrontmatterの値だけを表示します。Markdown本文は記事詳細ページを開いたときに表示します。

## Workers へのデプロイ

Workers と R2 は同じアカウントの `CLOUDFLARE_ACCOUNT_ID` を使います。ローカルと GitHub Actions はどちらも API トークンで認証します。ローカルでは `.env` の `CLOUDFLARE_API_TOKEN` に Workers 用トークンを設定し、`make deploy` でビルドして公開します。アカウント ID またはトークンが空の場合は公開を中止します。

GitHub Actions は main への push 時にデプロイします。GitHub の Repository secrets に `CLOUDFLARE_ACCOUNT_ID` と `CLOUDFLARE_API_TOKEN` を登録してください。ローカルの `.env` は Git 管理外です。R2 の S3 認証情報はデプロイには不要です。

## 外部画像配信 (Cloudflare R2)

共通画像（`static/glasses.png`、`static/no-image.svg`）は Git で管理し、Workers から配信します。R2 に転送するのは `static/media/` 配下だけです。記事・作品の画像は次の場所に置き、Markdown には `/media/` から始まるパスを書きます。

- 手動指定のカバーは `static/media/articles/<slug>/cover.png`
- 記事本文は `static/media/articles/<slug>/<画像名>.png`
- 作品は `static/media/works/<slug>/cover.<拡張子>`（例 `med-000-dev/cover.png`）。本文用の画像も同じフォルダに置きます。

画像名には小文字の英数字とハイフンを使い、拡張子は実際の形式に合わせます。

1. rclone を用意します（macOS では `brew install rclone`）。`rclone config` は不要です。
2. `.env.example` を参考に、`.env` に `CLOUDFLARE_ACCOUNT_ID` と `R2_BUCKET`（バケット名のみ）を設定します。対象バケットの「Object Read & Write」権限で発行した S3 用の Access Key ID と Secret Access Key を `R2_ACCESS_KEY_ID` と `R2_SECRET_ACCESS_KEY` に設定します。
3. `make rclone-list` で R2 の一覧を表示します。`make rclone-dry-run` で転送予定を確認し、`make rclone-upload` で転送、`make rclone-check` でローカルのファイルが R2 と一致するか確認します。旧コマンドの `make r2-dry-run` と `make r2-upload` も使えます。転送には `rclone copy` を使い、`static/media/` の内容をバケットの `media/` に反映します。変更した同名ファイルは上書きし、R2 にしかないファイルは残します。
4. `.env` またはビルド環境に `PUBLIC_R2_BASE_URL=https://asset.med-000.dev` を設定し、再ビルドします。ビルドだけなら S3 用の認証情報は不要です。

未設定時はローカルの画像を使います。ビルドでは R2 にアップロードしないため、画像の追加・更新時は差分を別途アップロードしてください。

## Work の追加

`src/work/` にMarkdownファイルを追加します。右端に表示する独立リンクは `github`、`zenn`、`qiita`、`other` にURLを書きます。カード全体をクリックしたときの遷移先は `href` で指定し（基本は成果物のサイト。`github` 等と重複しても構いません）、省略すると `/work/ファイル名` の詳細ページへ移動して frontmatter 以降の Markdown 本文を表示します。
作品画像は `image`、`href` のOGP画像、`github` のOGP画像の順に表示します。未指定や読み込み失敗時は次の候補に進み、すべて使えない場合は共通の `static/no-image.svg` を表示します。GitHub の自動生成画像は下部の言語割合まで収まるように表示します。OGP画像のURLは開発サーバー起動時とビルド時に取得します。リンクを変更したら `pnpm covers` で更新できます。

```md
---
title: 作品名
date: '2026-12-14'
summary: 一覧に表示する説明。
tags: [Go, WebRTC]
image: /media/works/example/cover.png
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
