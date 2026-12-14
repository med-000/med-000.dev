<script lang="ts">
	import { mediaUrl } from './media';

	const groups = [
		{ label: 'Languages', icons: [['go', 'Go'], ['typescript', 'TypeScript'], ['javascript', 'JavaScript'], ['java', 'Java'], ['python', 'Python'], ['c', 'C']] },
		{ label: 'Frontend / App', icons: [['react', 'React'], ['nextdotjs', 'Next.js'], ['vite', 'Vite'], ['tailwindcss', 'Tailwind CSS']] },
		{ label: 'Tools / Systems', icons: [['docker', 'Docker'], ['nginx', 'Nginx'], ['linux', 'Linux'], ['ubuntu', 'Ubuntu'], ['redis', 'Redis'], ['graphql', 'GraphQL']] }
	];
</script>

<div class="stack" aria-label="技術スタック">
	{#each groups as group}
		<div class="group">
			<span>{group.label}</span>
			<div class="icons">
				{#each group.icons as [icon, name]}
					<img src={mediaUrl('/stack/' + icon + '.svg')} alt={name} title={name} loading="lazy" />
				{/each}
			</div>
		</div>
	{/each}
</div>

<style>
	.stack { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px }
	.group { min-width: 0; border-top: 1px solid var(--line); padding-top: 10px }
	.group > span { display: block; margin-bottom: 12px; color: var(--muted); font: 11px ui-monospace, Menlo, monospace }
	.icons { display: flex; flex-wrap: wrap; align-items: center; gap: 12px }
	.icons img { display: block; width: 25px; height: 25px; object-fit: contain; filter: var(--stack-filter, none) }
	@media (max-width: 740px) {
		.stack { gap: 8px }
		.group > span { min-height: 2.6em; line-height: 1.3 }
		.icons { gap: 9px }
		.icons img { width: 22px; height: 22px }
	}
</style>
