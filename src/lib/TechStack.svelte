<script lang="ts">
	import {
		siTypescript,
		siJavascript,
		siNextdotjs,
		siTailwindcss,
		siGo,
		siPython,
		siOpenjdk,
		siPostgresql,
		siCloudflare,
		siDocker,
		siNginx,
		siUbuntu,
		siGithub,
		siGit,
		siScikitlearn,
		siFigma
	} from 'simple-icons';

	const java = { title: 'Java', path: siOpenjdk.path };

	const groups = [
		{
			label: 'Frontend',
			icons: [siTypescript, siJavascript, siNextdotjs, siTailwindcss]
		},
		{
			label: 'Backend',
			icons: [siGo, siPython, java, siPostgresql]
		},
		{
			label: 'Infra',
			icons: [siCloudflare, siDocker, siNginx, siUbuntu]
		},
		{
			label: 'Other',
			icons: [siGithub, siGit, siScikitlearn, siFigma]
		}
	];
</script>

<div class="stack" aria-label="技術スタック">
	{#each groups as group}
		<div class="group">
			<span>{group.label}</span>
			<div class="icons">
				{#each group.icons as icon}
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
	.stack { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px 20px }
	.group { min-width: 0; border-top: 1px solid var(--line); padding-top: 10px }
	.group > span { display: block; margin-bottom: 12px; color: var(--muted); font: 11px ui-monospace, Menlo, monospace }
	.icons { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; color: var(--muted) }
	.icons svg { display: block; width: 34px; height: 34px; fill: currentColor }
	@media (max-width: 1000px) {
		.stack { grid-template-columns: repeat(2, minmax(0, 1fr)) }
	}
	@media (max-width: 740px) {
		.stack { gap: 12px }
		.group > span { min-height: 2.6em; line-height: 1.3 }
		.icons { gap: 10px }
		.icons svg { width: 28px; height: 28px }
	}
</style>
