<script lang="ts">
	import { goto } from '$app/navigation';
	import { MediaQuery } from 'svelte/reactivity';
	import { sections } from '#lib/ui/sections.ts';

	let input = $state('');
	let hint = $state(0);
	const path = $derived('/' + input.trim().toLowerCase().replace(/^\/+|\/+$/g, ''));
	const destination = $derived(sections.find(item => item.href === path));
	const desktop = new MediaQuery('(width > 740px)');
	let showHints = $state(false);
	let active = $state(0);
	const matches = $derived(desktop.current && showHints && input.startsWith('/')
		? sections.filter(item => item.href.startsWith(input.toLowerCase()))
		: []);

	function suggest() {
		active = 0;
		showHints = true;
	}

	function selectCommand(event: KeyboardEvent) {
		if (!matches.length || event.isComposing) return;
		if (event.key === 'Escape') {
			showHints = false;
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			const step = event.key === 'ArrowDown' ? 1 : -1;
			active = (active + step + matches.length) % matches.length;
			document.getElementById('option-' + active)?.scrollIntoView({ block: 'nearest' });
		} else if (event.key === 'Tab' && !event.shiftKey && !destination) {
			input = matches[active].href;
			active = 0;
			showHints = false;
		} else if (event.key === 'Enter') {
			goto(matches[active].href);
		} else return;
		event.preventDefault();
	}

	$effect(() => {
		if (input) return;
		const timer = window.setInterval(() => {
			hint = (hint + 1) % sections.length;
		}, 2500);
		return () => window.clearInterval(timer);
	});

	function navigate(event: SubmitEvent) {
		event.preventDefault();
		if (destination) goto(destination.href);
	}
</script>

<div class="intro">
	<h1>med-000.dev</h1>
	<form onsubmit={navigate}>
		<label for="page-command" aria-hidden="true">&gt;</label>
		<div class="line">
			<input
				id="page-command"
				aria-label="ページに移動（{sections.map(item => item.href).join('、')}）"
				bind:value={input}
				role={desktop.current ? 'combobox' : undefined}
				aria-autocomplete={desktop.current ? 'list' : undefined}
				aria-expanded={desktop.current ? !!matches.length : undefined}
				aria-controls={desktop.current ? 'commands' : undefined}
				aria-activedescendant={matches.length ? 'option-' + active : undefined}
				onfocus={suggest}
				onblur={() => showHints = false}
				oninput={suggest}
				onkeydown={selectCommand}
				placeholder={sections[hint].href}
				enterkeyhint="go"
				autocomplete="off"
				autocapitalize="off"
				autocorrect="off"
				spellcheck="false"
			/>
		</div>
		<button type="submit" disabled={!destination} aria-label="移動">
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path d="M4 12h16m-7-7 7 7-7 7"/>
			</svg>
		</button>
		{#if desktop.current}
			<div class="picker" hidden={!matches.length}>
				<div id="commands" role="listbox" aria-label="ページ候補">
					{#each matches as item, i}
						<button type="button" role="option" tabindex="-1" id="option-{i}"
							aria-selected={active === i}
							onpointermove={() => active = i}
							onmousedown={event => event.preventDefault()}
							onclick={() => goto(item.href)}>
							<span aria-hidden="true">{active === i ? '›' : ''}</span>
							<span>{item.href}</span>
							<span class="description">{item.label}</span>
						</button>
					{/each}
				</div>
			</div>
		{/if}
	</form>
</div>

<style>
	.intro {
		position: relative;
		width: 46vw;
		margin: 0 0 8svh 1vw;
		container-type: inline-size;
	}
	h1 {
		margin: 0;
		font: 400 10.5cqw/1.3 Michroma, "Space Grotesk Variable", sans-serif;
		letter-spacing: -.045em;
	}
	form {
		position: relative;
		display: flex;
		align-items: center;
		margin-top: clamp(24px, 2.6vw, 40px);
		padding: 6px 7px 6px 20px;
		border: 1px solid var(--line);
		border-radius: 32px;
		background: color-mix(in srgb, var(--surface) 90%, transparent);
		box-shadow: var(--card-shadow);
		backdrop-filter: blur(12px);
	}
	label { display: none }
	.line { flex: 1; min-width: 0 }
	input {
		display: block;
		width: 100%;
		min-height: 44px;
		padding: 0;
		border: none;
		outline: none;
		background: transparent;
		font: inherit;
		font-size: 16px;
		color: inherit;
	}
	input::placeholder { color: var(--muted) }
	button[type="submit"] {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: none;
		border-radius: 50%;
		background: var(--ink);
		color: var(--bg);
	}
	button:disabled { background: transparent; color: var(--muted); cursor: default }
	@media (width > 740px) {
		.intro {
			display: grid;
			grid-template-columns: max-content;
			margin-bottom: 15svh;
		}
		form { contain: inline-size }
		form:has(input:focus-visible) { border-color: var(--muted) }
		.picker {
			position: absolute;
			inset: calc(100% + 8px) 0 auto;
			padding: 5px;
			background: var(--surface);
			border: 1px solid var(--line);
			border-radius: 18px;
			box-shadow: var(--card-shadow-hover);
		}
		#commands { max-height: 30dvh; overflow: auto }
		#commands button {
			display: grid;
			grid-template-columns: 16px 1fr auto;
			align-items: center;
			width: 100%;
			padding: 10px 14px 10px 6px;
			text-align: left;
			border: none;
			border-radius: 13px;
			background: transparent;
			font: inherit;
			color: inherit;
		}
		.description { color: var(--muted); font-size: 13px }
		#commands button[aria-selected="true"] {
			background: color-mix(in srgb, var(--ink) 8%, transparent);
		}
	}
	@media (max-width: 740px) {
		.intro { width: 100%; margin: 24px 0 6svh; text-align: center }
		form {
			width: min(100%, 420px);
			margin: clamp(24px, 3vw, 48px) auto 0;
			padding: 6px 8px 6px 12px;
			background: var(--surface);
			font: 16px/1.5 Menlo, Consolas, monospace;
		}
		form:focus-within { border-color: var(--muted) }
		label { display: block; padding-right: 1ch; cursor: text }
	}
</style>
