<script lang="ts">
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { sections } from '#lib/sections.ts';
	import type { LayoutProps } from './$types';
	import '@fontsource-variable/space-grotesk/index.css';
	import '@fontsource/michroma/index.css';
	import { socialIcons } from '#lib/socialIcons.ts';
	import PointerGlow from '#lib/PointerGlow.svelte';
	import Starfield from '#lib/Starfield.svelte';
	import { drawBody, scenes } from '#lib/celestial.ts';
	import './style.css';

	const footerLinks = [
		{ name: 'GitHub', href: 'https://github.com/med-000', icon: socialIcons.github },
		{ name: 'X', href: 'https://x.com/med_rk000', icon: socialIcons.x },
		{ name: 'Gmail', href: 'mailto:med.rk000@gmail.com', icon: socialIcons.gmail },
		{ name: 'Zenn', href: 'https://zenn.dev/med', icon: socialIcons.zenn }
	];

	let { children }: LayoutProps = $props();
	let index = $derived(sections.findIndex(link => link.href === page.url.pathname));
	let open = $state(false);
	afterNavigate(() => open = false);

	function toggleTheme() {
		const root = document.documentElement;
		const mode = getComputedStyle(root).colorScheme === 'dark' ? 'light' : 'dark';
		root.dataset.theme = mode;
		try {
			localStorage.setItem('med-000-theme', mode);
		} catch {
			// The current page still works when storage is disabled.
		}
	}
</script>

{#snippet themeToggle(extraClass: string)}
	<button class={`theme ${extraClass}`} aria-label="ライトモードとダークモードを切り替える" onclick={toggleTheme}>
		<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none" aria-hidden="true">
			<g class="sun">
				<circle cx="12" cy="12" r="4"/>
				<path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>
			</g>
			<path class="moon" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>
		</svg>
	</button>
{/snippet}

<svelte:head>
	<link rel="icon" type="image/png" href="/glasses.png" />
	<link rel="apple-touch-icon" href="/glasses.png" />
	<title>{index >= 0 ? sections[index].name + ' | med-000.dev' : 'med-000.dev'}</title>
</svelte:head>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') open = false; }} />
<div class="shell" class:inner={index >= 0}>
	<header id="top">
		<a href="/" class="brand" onclick={() => open = false}><img hidden src="/glasses.png" alt="" width="36" height="36"/>med-000.dev</a>
		<button class="menu" aria-label={open ? 'メニューを閉じる' : 'メニューを開く'} aria-controls="navigation" aria-expanded={open} onclick={() => open = !open}>
			<span></span><span></span>
		</button>
		<nav id="navigation" aria-label="メインメニュー" class:open>
			<div class="menu-theme-control">{@render themeToggle('menu-theme')}</div>
			<div class="nav-pages">
				{#each sections as link, i}
					<a href={link.href} aria-current={i === index ? 'page' : undefined} onclick={() => open = false}>
						{link.name}
					</a>
				{/each}
			</div>
			<div class="menu-extras">
				<div class="menu-socials">
					{#each footerLinks as link}
						<a href={link.href} aria-label={link.name} title={link.name} target={link.href.startsWith('https://') ? '_blank' : undefined} rel={link.href.startsWith('https://') ? 'noopener noreferrer' : undefined}>
							<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={link.icon}/></svg>
						</a>
					{/each}
				</div>
			</div>
		</nav>
		{@render themeToggle('header-theme')}
	</header>
	{#key index}
		{#if index === 0}
			<main class="about-main">
				<Starfield detail />
				{@render children()}
			</main>
		{:else if index >= 0}
			{@const next = sections[(index + 1) % sections.length]}
			<main class="detail">
				<Starfield detail />
				<canvas class="detail-scene" width="1500" height="1020" aria-hidden="true" use:drawBody={scenes[index]}></canvas>
				<div class="eyebrow">0{index + 1} &nbsp; / &nbsp; {sections[index].label}</div>
				<h1>{sections[index].name}</h1>
				<section>{@render children()}</section>
				{#if index !== 1 && index !== 2}<a class="next" href={next.href}>Next &nbsp; / &nbsp; {next.name}　→</a>{/if}
			</main>
		{:else}
			{@render children()}
		{/if}
	{/key}
	<footer>
		<a href="/" class="signature">© {new Date().getFullYear()} med-000.dev</a>
		<svg class="phases" viewBox="0 0 134 14" width="134" height="14" aria-hidden="true" fill="currentColor">
			<g fill="none" stroke="currentColor">
				{#each [7, 27, 47, 67, 87, 107, 127] as x}
					<circle cx={x} cy="7" r="5.5"/>
				{/each}
			</g>
			<path d="M27 1.5a5.5 5.5 0 0 1 0 11a3 5.5 0 0 0 0-11M47 1.5a5.5 5.5 0 0 1 0 11z"/>
			<circle cx="67" cy="7" r="5.5"/>
			<path transform="translate(134 0) scale(-1 1)" d="M27 1.5a5.5 5.5 0 0 1 0 11a3 5.5 0 0 0 0-11M47 1.5a5.5 5.5 0 0 1 0 11z"/>
		</svg>
		<nav class="footer-links" aria-label="フッター">
			{#each footerLinks as link}
				<a href={link.href} aria-label={link.name} title={link.name}>
					<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
						<path d={link.icon}/>
					</svg>
				</a>
			{/each}
		</nav>
		<a href="#top" class="back-top" aria-label="ページ先頭へ">
			<svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.4" fill="none" aria-hidden="true">
				<path d="M10 18V2m-6 6 6-6 6 6"/>
			</svg>
		</a>
	</footer>
</div>
<PointerGlow />
