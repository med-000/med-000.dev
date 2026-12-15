<script lang="ts">
	import { socialIcons } from '#lib/ui/social-icons.ts';
	import { qiitaIcon } from '#lib/ui/qiita-icon.ts';
	import type { WorkPlatform } from '#lib/content/works.ts';
	let { platform }: { platform: WorkPlatform } = $props();
	const labels = { github: 'GitHub', zenn: 'Zenn', qiita: 'Qiita', other: '外部サイト' };
	let icon = $derived(platform === 'github' ? socialIcons.github : platform === 'zenn' ? socialIcons.zenn : qiitaIcon);
</script>

<span class="mark" aria-hidden="true">
	{#if platform === 'other'}
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M13 4h7v7M20 4 10 14"/><path d="M20 14v6H4V4h6"/></svg>
	{:else}
		<svg viewBox="0 0 24 24" fill="currentColor"><path d={icon}/></svg>
	{/if}
</span>

<style>
	.mark { display: inline-flex; flex: none; align-items: center; justify-content: center; color: inherit }
	svg { width: 16px; height: 16px }
</style>
