# cosmedrk
コズメドリック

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
