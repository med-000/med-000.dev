import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

const local = !process.env.GITHUB_ACTIONS && existsSync('.env')
	? parseEnv(readFileSync('.env', 'utf8'))
	: {};
const env = { ...process.env };
for (const key of ['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN']) {
	const value = (env[key] ?? local[key])?.trim();
	if (!value) {
		console.error(`${key} が未設定のためデプロイを中止しました。`);
		process.exit(1);
	}
	env[key] = value;
}

const result = spawnSync('pnpm', ['dlx', 'cf@1.1.0', 'deploy', '--prebuilt'], { env, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
