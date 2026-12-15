<script lang="ts">
	import { techGroups } from './tech-stack.ts';
</script>

<div class="stack" aria-label="技術スタック">
	{#each techGroups as group}
		<div class="group">
			<span>{group.label}</span>
			<div class="icons">
				{#each group.icons.slice(0, 4) as icon}
					<svg viewBox="0 0 24 24" role="img" aria-label={icon.title}>
						<title>{icon.title}</title>
						<path d={icon.path} />
					</svg>
				{/each}
			</div>
		</div>
	{/each}
</div>

<style>
	.stack { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px 20px }
	.group { min-width: 0; border-top: 1px solid var(--line); padding-top: 12px }
	.group > span { display: block; margin-bottom: 14px; color: var(--muted); font: 11px ui-monospace, Menlo, monospace }
	.icons { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; color: var(--muted) }
	.icons svg { display: block; width: var(--stack-icon, 34px); height: var(--stack-icon, 34px); fill: currentColor }
	@media (max-width: 1000px) { .stack { grid-template-columns: repeat(2, minmax(0, 1fr)) } }
	@media (max-width: 740px) {
		.stack { gap: 18px 12px }
		.group > span { min-height: 2.6em; line-height: 1.3 }
		.icons { gap: 12px }
		.icons svg { width: 28px; height: 28px }
	}
</style>
