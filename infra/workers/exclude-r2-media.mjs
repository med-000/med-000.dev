import { rm } from 'node:fs/promises';
import { loadEnv } from 'vite';

// SvelteKit copies static/ into the Worker even when all media URLs point to R2.
const env = loadEnv('production', process.cwd(), 'PUBLIC_');
if (env.PUBLIC_R2_BASE_URL?.trim().replace(/\/+$/, '')) {
	await rm('.cloudflare/output/v1/workers/default/assets/media', { recursive: true, force: true });
}
