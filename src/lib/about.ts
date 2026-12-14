import YAML from 'yaml';

export type Profile = {
	title: string;
	affiliation: string;
	image: string;
	summary: string;
};

const files = import.meta.glob('/src/about/*.md', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

const raw = files['/src/about/about.md'];
if (!raw) throw new Error('src/about/about.md is missing');
const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
if (!match) throw new Error('src/about/about.md needs YAML frontmatter');
const meta = YAML.parse(match[1]);
if (typeof meta?.title !== 'string' || typeof meta?.affiliation !== 'string' || typeof meta?.image !== 'string' || typeof meta?.summary !== 'string') {
	throw new Error('src/about/about.md needs title, affiliation, image and summary');
}
const body = raw.slice(match[0].length);

export const profile: Profile = {
	title: meta.title,
	affiliation: meta.affiliation,
	image: meta.image,
	summary: meta.summary
};

export async function renderAbout() {
	const { marked } = await import('marked');
	return marked.parse(body, { async: false });
}
