<div align="center">

<img src="static/glasses.png" width="96" alt="サングラスのアイコン">

# med-000.dev

Riki Maeda の制作物、開発の記録、技術記事をまとめたポートフォリオ。

[![SvelteKit](https://img.shields.io/badge/SvelteKit-3-FF3E00?style=for-the-badge&logo=svelte&logoColor=white)](https://svelte.dev/docs/kit)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](infra/workers/)

[**サイトを見る ↗**](https://med-000.dev/)　·　[開発を始める](#development)　·　[コンテンツの管理](docs/content.md)　·　[デプロイ](docs/deployment.md)

</div>

[![月と星空を描いたトップページ。左側の入力欄から各ページに移動できる](docs/assets/home.jpg)](https://med-000.dev/)

## Overview

トップページでは、月や土星、渦巻銀河など8種類の天体を切り替えられます。天体の模様は [Canvas 2D で点を重ねて描画](src/lib/sky/bodies.ts)しています。スクロールして各セクションを眺めるほか、入力欄に `/work` などのパスを打ち込んで直接移動できます。

| [About](https://med-000.dev/about) | [Work](https://med-000.dev/work) |
| --- | --- |
| ![プロフィールを中心に技術アイコンが軌道上に並ぶ画面](docs/assets/about.jpg) | ![作品のサムネイルと技術タグが並ぶ一覧](docs/assets/work.jpg) |
| 技術スタックを分野別に絞り込み、GitHub の活動履歴を確認できます。 | 作品ごとに開発の概要と使用技術を掲載。公開サイトやソースコード、関連記事へ移動できます。 |
| **[Background](https://med-000.dev/background)** | **[Article](https://med-000.dev/article)** |
| ![年ごとに経歴をまとめたタイムライン](docs/assets/background.jpg) | ![記事のカバーと公開日、タグを表示した一覧](docs/assets/article.jpg) |
| 大学での活動やインターン、ハッカソンへの参加を時系列でたどれます。 | サイト内の記事と、Qiita・Zenn・note などに公開した記事を新着順に読めます。 |

## Tech Stack

| 分野 | 技術 | 用途 |
| --- | --- | --- |
| アプリケーション | SvelteKit 3 / Svelte 5 / TypeScript 6 | ページのルーティング、コンポーネント、サーバー API |
| グラフィックス | Canvas 2D / CSS | 天体、星空、ポインターに反応する粒子、ライト・ダークテーマ |
| フォント | Michroma / Space Grotesk / Zen Kaku Gothic New | ロゴ、欧文、和文の表示 |
| コンテンツ | Markdown / YAML / marked / highlight.js | メタデータの読み込み、本文の HTML 変換、コードの色分け |
| カバー画像 | @resvg/resvg-js | 記事のタイトルと著者名から 1200 × 630 px の PNG を生成 |
| 開発・ビルド | Node.js 24 / pnpm 10 / Vite 8 | 依存関係の管理、開発サーバー、本番ビルド |
| 公開・配信 | GitHub Actions / Cloudflare Workers / R2 | サイトの自動デプロイと画像の配信 |

## Project Structure

```text
.
├── src/
│   ├── routes/              ページ、共通レイアウト、API
│   ├── lib/
│   │   ├── home/            トップページの各セクション
│   │   ├── sky/             天体・星空の描画とアニメーション
│   │   ├── profile/         プロフィールと技術スタック
│   │   ├── contributions/   GitHub の活動カレンダー
│   │   ├── work/            作品カード
│   │   ├── ui/              共通アイコン、タグ、ナビゲーション
│   │   ├── content/         Markdown の読み込みと画像 URL の解決
│   │   └── generated/       外部の OGP 画像 URL（自動生成）
│   ├── styles/              共通 CSS とテーマ
│   ├── article/             記事の Markdown
│   ├── work/                作品の Markdown
│   └── background/          経歴の Markdown
├── static/
│   ├── media/               R2 に転送する記事・作品の画像
│   └── generated/covers/    サイトに同梱する記事カバー
├── scripts/
│   ├── generate-previews.mjs 画像生成と OGP 取得の起点
│   └── previews/            カバーの描画と OGP 画像 URL の抽出
├── infra/
│   ├── workers/             Workers の公開処理と配信ファイルの整理
│   └── r2/                  rclone による画像の差分コピーと照合
├── .github/workflows/       main への push で実行するデプロイ
└── docs/                    運用手順と README 用のスクリーンショット
```

画面を変更するときは [routes](src/routes/) の各ページから、表示する内容を変更するときは [記事](src/article/_template.md)・[作品](src/work/_template.md)・[経歴](src/background/_template.md) のテンプレートから始められます。

Svelte コンポーネントは `PascalCase.svelte`、通常のモジュールは `kebab-case.ts` または `kebab-case.mjs` で命名します。SvelteKit の予約ファイル名はそのまま使います。機能内の参照には相対パス、機能をまたぐ参照には `#lib/` を使います。

## Development

Node.js 24 と pnpm を使います。nvm を利用している場合は、リポジトリのルートで次のコマンドを実行してください。

```sh
nvm install
corepack enable pnpm
pnpm install
pnpm dev --open
```

開発サーバーの既定の URL は [localhost:5173](http://localhost:5173/) です。Cloudflare の認証情報は不要です。`PUBLIC_R2_BASE_URL` が未設定の場合、手動で追加した画像はローカルの `static/media/` から読み込みます。このフォルダは Git 管理外です。

| コマンド | 内容 |
| --- | --- |
| `pnpm check` | Svelte と TypeScript の型チェック |
| `pnpm covers` | 記事カバーの再生成と外部 OGP 画像 URL の更新 |
| `pnpm build` | 本番用にビルド |
| `pnpm preview` | ビルド結果をローカルで確認 |
| `make help` | Workers と R2 の操作一覧を表示 |

## Content & Deployment

**記事と作品**　Markdown の先頭にタイトルや日付を記述します。`href` があれば外部ページへ、なければファイル名に対応するサイト内の詳細ページへ移動します。`pnpm dev` と `pnpm build` の開始時に外部の OGP 画像 URL を取得し、記事のカバーも生成します。[記事・作品・経歴の追加例](docs/content.md)

**サイトの公開**　`main` にマージすると、[GitHub Actions](.github/workflows/deploy.yml) がビルドして Cloudflare Workers に公開します。ローカルからは `make deploy` で同じ[公開スクリプト](infra/workers/deploy.mjs)を実行できます。

**画像の配信**　本番では `static/media/` の画像を R2 の `media/` から配信します。画像の転送は自動デプロイとは別に行うため、新しい画像を使う場合はマージ前に `make rclone-dry-run` で差分を確認し、`make rclone-upload` で転送します。共通アイコンと自動生成した記事カバーは Workers に同梱します。[認証設定と画像の転送手順](docs/deployment.md)
