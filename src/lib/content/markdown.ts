import { marked } from 'marked';
import { mediaUrl } from './media.ts';

export function renderMarkdown(source: string) {
	return marked.parse(source, {
		async: false,
		walkTokens(token) {
			if (token.type === 'image') token.href = mediaUrl(token.href);
		}
	});
}
