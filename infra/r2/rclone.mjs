import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const target = process.argv[2];
if (!['rclone-list', 'rclone-dry-run', 'rclone-upload', 'rclone-check'].includes(target)) process.exit(1);
if (existsSync('.env')) process.loadEnvFile('.env');

const required = ['CLOUDFLARE_ACCOUNT_ID', 'R2_BUCKET', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY'];
const missing = required.filter(key => !process.env[key]?.trim());
if (missing.length) {
	console.error('.env に設定してください: ' + missing.join(', '));
	process.exit(1);
}

const { CLOUDFLARE_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
if (!/^[a-f0-9]{32}$/i.test(CLOUDFLARE_ACCOUNT_ID) || !/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(R2_BUCKET)) {
	console.error('CLOUDFLARE_ACCOUNT_ID と R2_BUCKET の形式を確認してください。');
	process.exit(1);
}

function run(command, args, env = process.env) {
	const result = spawnSync(command, args, { stdio: 'inherit', env });
	if (result.error) console.error(result.error.message);
	if (result.status !== 0) process.exit(result.status ?? 1);
}

const remote = 'mediaR2:' + R2_BUCKET + '/media';
const commands = {
	'rclone-list': ['lsf', remote, '--recursive', '--files-only'],
	'rclone-dry-run': ['copy', 'static/media', remote, '--dry-run', '--verbose'],
	'rclone-upload': ['copy', 'static/media', remote, '--progress'],
	'rclone-check': ['check', 'static/media', remote, '--one-way']
};
const args = [...commands[target], '--config', '/dev/null', '--exclude', '.DS_Store', '--exclude', '._*'];

run('rclone', args, {
	...process.env,
	RCLONE_CONFIG_MEDIAR2_TYPE: 's3',
	RCLONE_CONFIG_MEDIAR2_PROVIDER: 'Cloudflare',
	RCLONE_CONFIG_MEDIAR2_ENDPOINT: `https://${CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
	RCLONE_CONFIG_MEDIAR2_ACCESS_KEY_ID: R2_ACCESS_KEY_ID,
	RCLONE_CONFIG_MEDIAR2_SECRET_ACCESS_KEY: R2_SECRET_ACCESS_KEY,
	RCLONE_CONFIG_MEDIAR2_NO_CHECK_BUCKET: 'true'
});
