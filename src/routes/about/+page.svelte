<script lang="ts">
	import { profile } from '#lib/content.ts';
	import { mediaUrl } from '#lib/media.ts';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<div class="about">
	<div class="identity">
		<img class="portrait" src={mediaUrl(profile.image)} width="128" height="128" alt="サングラスのアイコン" />
		<h2>{profile.title}</h2>
		<p class="affiliation">{profile.affiliation}</p>
	</div>
	<div class="intro">
		<p>{profile.summary}</p>
		<div class="body">{@html data.html}</div>
	</div>
</div>

<style>
	.about {
		display: grid;
		grid-template-columns: minmax(220px, 340px) minmax(0, 1fr);
		align-items: start;
		gap: clamp(32px, 6vw, 96px);
	}
	.intro > p { white-space: pre-line }
	.intro > p:first-child { margin-top: 0 }
	@media (max-width: 740px) {
		.about { grid-template-columns: 1fr; gap: 20px }
	}
</style>
