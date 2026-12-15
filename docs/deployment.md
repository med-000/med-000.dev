# Cloudflare への公開

[README に戻る](../README.md)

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
