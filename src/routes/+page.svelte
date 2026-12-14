<script lang="ts">
	import './composer.css';
	import Contributions from '#lib/Contributions.svelte';
	import HeroTitle from '#lib/HeroTitle.svelte';
	import Starfield from '#lib/Starfield.svelte';
	import Celestial from '#lib/Celestial.svelte';
	import { sections } from '#lib/sections.ts';
	import { articles, background, profile, works } from '#lib/content.ts';
</script>

<main class="home">
	<div class="hero">
		<Starfield />
		<Celestial />
		<HeroTitle />
	</div>
	<div class="directory">
		{#each sections as item}
			<section>
				<h2>
					<a href={item.href}>
						{item.name}<small>{item.label}</small>
						<span aria-hidden="true">
							<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4">
								<path d="M3 10h14m-6-6 6 6-6 6"/>
							</svg>
						</span>
					</a>
				</h2>
				{#if item.href === '/about'}
					<div class="profile-row">
						<a class="bio" href={item.href}>
							<img class="portrait" src={profile.image} alt="" loading="lazy" />
							<div>
								<strong>{profile.title}</strong>
								<p class="affiliation">{profile.affiliation}</p>
								<p>{profile.summary}</p>
							</div>
						</a>
						<Contributions />
					</div>
				{:else if item.href === '/background'}
					<ul class="timeline">
						{#each background.slice(0, 4) as entry}
							<li>
								<a href={'/background#event-' + entry.date}>
									<span class="event-icon" aria-hidden="true">{entry.icon}</span>
									<span>{entry.title}</span>
									<span class="tags">{#each entry.tags as tag}<span>{tag}</span>{/each}</span>
									<time datetime={entry.date}>{entry.date.replace('-', '.')}</time>
								</a>
							</li>
						{/each}
					</ul>
				{:else}
					<div class="gallery">
						{#each (item.href === '/work' ? works : articles).slice(0, 3) as entry}
							<a href={entry.href ?? '/article'}>
								<span class="thumbnail"><img src={entry.image} loading="lazy" alt="" /></span>
								<strong>{entry.title}</strong>
								<time datetime={entry.date}>{entry.date.replaceAll('-', '.')}</time>
							</a>
						{/each}
					</div>
				{/if}
			</section>
		{/each}
	</div>
</main>
