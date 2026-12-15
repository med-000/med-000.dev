# コンテンツの管理

[README に戻る](../README.md)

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
