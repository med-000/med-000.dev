import { workImages } from './work-images';
import YAML from 'yaml';

export type WorkPlatform = 'github' | 'zenn' | 'qiita' | 'other';

const platforms: WorkPlatform[] = ['github', 'zenn', 'qiita', 'other'];

export type WorkLink = { platform: WorkPlatform; href: string };

export type Work = {
	slug: string;
	date: string;
	title: string;
	images: string[];
	alt: string;
	href: string;
	summary: string;
	tags: string[];
	links: WorkLink[];
};

const files = import.meta.glob('/src/work/*.md', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

export const works: Work[] = Object.entries(files).filter(([path]) => !path.split('/').at(-1)!.startsWith('_')).map(([path, raw]) => {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
	if (!match) throw new Error(`${path} needs YAML frontmatter`);
	const meta = YAML.parse(match[1]);
	if (typeof meta?.title !== 'string' || typeof meta?.date !== 'string' || typeof meta?.summary !== 'string' || !Array.isArray(meta?.tags) || !meta.tags.every((tag: unknown) => typeof tag === 'string')) {
		throw new Error(`${path} needs title, date, summary and tags`);
	}
	if (meta.image != null && typeof meta.image !== 'string') {
		throw new Error(`${path} image must be a string`);
	}
	if (meta.external !== undefined) {
		throw new Error(`${path} uses github, zenn, qiita or other instead of external`);
	}
	if (meta.href !== undefined && (typeof meta.href !== 'string' || !/^(\/|https?:\/\/)/.test(meta.href))) {
		throw new Error(`${path} href must start with / or http(s)://`);
	}
	const links: WorkLink[] = platforms.flatMap((platform) => {
		const href = meta[platform];
		if (href === undefined) return [];
		if (typeof href !== 'string' || !/^https?:\/\//.test(href)) throw new Error(`${path} ${platform} must be an http(s) URL`);
		return [{ platform, href }];
	});
	const slug = path.split('/').at(-1)!.replace(/\.md$/, '');
	return {
		slug,
		date: meta.date,
		sortDate: meta.sortDate ?? meta.date,
		title: meta.title,
		images: [meta.image?.trim(), workImages[meta.href], workImages[meta.github]].filter(Boolean),
		alt: typeof meta.alt === 'string' ? meta.alt : meta.title,
		href: typeof meta.href === 'string' ? meta.href : `/work/${slug}`,
		summary: meta.summary,
		tags: meta.tags,
		links
	};
}).sort((a, b) => b.sortDate.localeCompare(a.sortDate) || b.date.localeCompare(a.date));

export async function renderWork(slug: string) {
	const raw = files[`/src/work/${slug}.md`];
	if (!raw) return null;
	const match = raw.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
	if (!match) return null;
	const { renderMarkdown } = await import('./markdown');
	return renderMarkdown(raw.slice(match[0].length));
}
