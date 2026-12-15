import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_R2_BASE_URL: {
		public: true,
		static: true,
		description: 'Cloudflare R2 public base URL for external image delivery',
		schema: (value) => (value ?? '').trim().replace(/\/+$/, '')
	}
});
