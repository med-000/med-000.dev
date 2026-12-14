import { error, redirect } from '@sveltejs/kit';
import { posts, renderPost } from '#lib/posts.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const post = posts.find(item => item.slug === params.slug);
	if (!post) error(404, '記事が見つかりません');
	if (post.href.startsWith('https://')) redirect(307, post.href);
	return { post: { ...post, html: await renderPost(post.slug) ?? '' } };
};
