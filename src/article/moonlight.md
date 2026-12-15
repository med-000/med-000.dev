---
title: SvelteKit で作ったポートフォリオ med-000.dev の技術構成
date: '2026-12-14'
author: Riki Maeda
summary: トップの天体を描く仕組み、Markdown での記事管理、Cloudflare Workers と R2 を使った配信について紹介します。
tags: [SvelteKit, Canvas, Cloudflare]
---

# はじめに

ポートフォリオを作り直しました。今回は、このサイトをどう作ったか、画面の実装から記事を公開するまでの流れに沿って紹介します。

## SvelteKit と TypeScript でページを作る

フロントエンドには Svelte 5 と SvelteKit 3 を使い、コードは TypeScript で書いています。

たとえば、[作品一覧](/work)のレイアウトは `src/routes/work/+page.svelte` にあります。作品のサムネイルやリンクのアイコンはトップページでも使うので、`src/lib/work/` にコンポーネントとして切り出しました。

ヘッダーやライト・ダークテーマの切り替えは、全ページ共通の `src/routes/+layout.svelte` にまとめています。

## トップの月を Canvas 2D で描く

[トップページ](/)の月は、小さな点を Canvas に描いて作っています。右下の矢印を押すと、月から土星、ブラックホールへと切り替わります。

天体は全部で8種類あります。どれを表示しているかは Svelte の `$state` で管理し、次に表示する天体の番号は `$derived` で計算しています。

```ts
let current = $state(0);
let next = $derived((current + 1) % bodies.length);
```

最後の天体まで進むと、次は先頭の月に戻ります。天体ごとの描画処理は `src/lib/sky/bodies.ts` にまとめています。

## この記事も Markdown で管理する

記事を追加するときは、`src/article/` に Markdown ファイルを1つ作ります。ファイルの先頭にある YAML 形式のメタデータを frontmatter と呼びます。この記事なら、ここにタイトルや公開日、タグを書いています。

```yaml
title: SvelteKit で作ったポートフォリオ med-000.dev の技術構成
date: '2026-12-14'
tags: [SvelteKit, Canvas, Cloudflare]
```

一覧にはこの情報と要約を使い、詳細ページでは `marked` で本文を HTML に変換します。上のコードの色分けには `highlight.js` を使っています。

Qiita や Zenn に書いた記事も同じフォルダで管理しています。frontmatter に `href` を指定すると、[記事一覧](/article)から直接そちらに移動できます。本文を二重に管理せずに済むのが便利です。

## Cloudflare Workers と R2 で公開する

`main` に変更が入ると、GitHub Actions でサイトをビルドして Cloudflare Workers にデプロイします。このとき、自作記事のタイトルと著者名からカバー画像を生成し、外部記事についてはリンク先の OGP 画像の URL を取得します。

作品のスクリーンショットや記事本文に使う画像は Cloudflare R2 に置いています。画像を追加したときは、公開前に次のコマンドで差分を確認してから転送します。

```sh
make rclone-dry-run
make rclone-upload
```

この記事のように本文とコードだけなら、画像の転送は不要です。Markdown を更新してマージすれば、一覧への反映からカバー画像の生成まで自動で進みます。

ソースコードとローカルでの起動手順は [GitHub](https://github.com/med-000/med-000.dev) にまとめています。
