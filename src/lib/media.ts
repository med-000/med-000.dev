import { PUBLIC_R2_BASE_URL } from '$app/env/public';

export function getMediaBaseUrl(): string {
	return PUBLIC_R2_BASE_URL;
}

export function mediaUrl(path: string): string {
	if (!path || /^(?:https?:|data:|blob:)/.test(path)) return path;
	const base = getMediaBaseUrl();
	if (!base) return path;
	return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function absoluteMediaUrl(path: string, origin: string): string {
	const resolved = mediaUrl(path);
	if (/^https?:\/\//.test(resolved)) return resolved;
	return `${origin}${resolved.startsWith('/') ? resolved : `/${resolved}`}`;
}
