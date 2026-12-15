<script lang="ts">
	import { goto } from '$app/navigation';
	// Extracted from med-000/assets/dark_mode.svg.
	import sunglassesArt from './sunglasses-outline.txt?raw';

	// Commands that move to the matching page.
	const routes = ['/about', '/work', '/article'];

	let input = $state('');
	let hint = $state(0);

	$effect(() => {
		if (input) return;
		const timer = window.setInterval(() => {
			hint = (hint + 1) % routes.length;
		}, 2500);
		return () => window.clearInterval(timer);
	});

	const path = $derived('/' + input.trim().toLowerCase().replace(/^\/+|\/+$/g, ''));

	function submit(event: KeyboardEvent) {
		if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
		event.preventDefault();
		send();
	}

	function send() {
		if (!routes.includes(path)) return;
		goto(path);
		input = '';
	}

	// Draw fixed-width cells so the banner doesn't depend on the system font.
	const glyphs: Record<string, string[]> = {
		c: [' ▓▓▓▓', '▓    ', '▓    ', '▓    ', ' ▓▓▓▓'],
		o: [' ▓▓▓ ', '▓   ▓', '▓   ▓', '▓   ▓', ' ▓▓▓ '],
		s: [' ▓▓▓▓', '▓    ', ' ▓▓▓ ', '    ▓', '▓▓▓▓ '],
		m: ['▓   ▓', '▓▓ ▓▓', '▓ ▓ ▓', '▓   ▓', '▓   ▓'],
		e: ['▓▓▓▓▓', '▓    ', '▓▓▓▓ ', '▓    ', '▓▓▓▓▓'],
		d: ['▓▓▓▓ ', '▓   ▓', '▓   ▓', '▓   ▓', '▓▓▓▓ '],
		r: ['▓▓▓▓ ', '▓   ▓', '▓▓▓▓ ', '▓  ▓ ', '▓   ▓'],
		k: ['▓   ▓', '▓  ▓ ', '▓▓▓  ', '▓  ▓ ', '▓   ▓'],
		'-': ['     ', '     ', '▓▓▓▓▓', '     ', '     '],
		'0': [' ▓▓▓ ', '▓   ▓', '▓   ▓', '▓   ▓', ' ▓▓▓ '],
		'.': [' ', ' ', ' ', ' ', '▓'],
		v: ['▓   ▓', '▓   ▓', '▓   ▓', ' ▓ ▓ ', '  ▓  ']
	};
	const title = 'med-000.dev';
	const rows = Array.from({ length: 5 }, (_, i) =>
		[...title].map(letter => glyphs[letter][i]).join(' ')
	);
	const blocks = rows.map((row, y) => [...row].map((cell, x) =>
		cell === '▓' ? `M${x*10} ${y*16}h10v16h-10z` : ''
	).join('')).join('');

</script>

<div class="terminal">
	<div class="titlebar" aria-hidden="true"></div>
	<div class="prompt" aria-hidden="true"><span class="prefix"><span class="host">med@med-000.dev</span> ~ $</span> <b>whoami</b></div>
	<h1 aria-label={title}>
		<span class="reveal">
			<svg viewBox="0 0 {rows[0].length*10} 80" aria-hidden="true">
				<defs>
					<pattern id="shade" width="4" height="4" patternUnits="userSpaceOnUse">
						<path fill="currentColor" d="M0 0h4v4H0z" opacity=".72"/>
						<path fill="currentColor" d="M0 0h2v2H0zM2 2h2v2H2z"/>
					</pattern>
				</defs>
				<path fill="url(#shade)" d={blocks}/>
			</svg>
		</span>
	</h1>

	<div class="mascot" aria-hidden="true">
		<pre>{sunglassesArt}</pre>
	</div>

	<div class="command">
		<label class="entry">
			<span class="sigil" aria-hidden="true">&gt;</span>
			<span class="line">
				<textarea
					aria-label="コマンド入力（/about、/work、/article で移動）"
					rows="1"
					enterkeyhint="send"
					bind:value={input}
					placeholder={routes[hint]}
					autocomplete="off"
					autocapitalize="off"
					autocorrect="off"
					spellcheck="false"
					onkeydown={submit}
				></textarea>
				<span class="caret" aria-hidden="true"></span>
			</span>
		</label>
		<button class="send" aria-label="コマンドを送信" disabled={!routes.includes(path)} onclick={send}>
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path d="M12 20V4m-7 7 7-7 7 7"/>
			</svg>
		</button>
		<div class="meta">
			<span class="model" aria-hidden="true">model <b>med-000-v1</b></span>
		</div>
	</div>
</div>

<style>
	.terminal {
		--accent: light-dark(#654899, #b4a7d6);
		--inset: clamp(12px, 1.5vw, 24px);
		--frame: color-mix(in srgb, var(--ink) 15%, transparent);
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: clamp(16px, 1.5vw, 28px);
		width: min(43vw, 680px);
		margin: 2rem 0 max(2rem, 8svh) 1vw;
		padding: 0 var(--inset) var(--inset);
		border: 1px solid var(--frame);
		border-radius: 12px;
		background: color-mix(in srgb, var(--bg) 88%, transparent);
		box-shadow: 0 8px 28px #0000000a;
		font: clamp(14px, 1.17vw, 22px)/1.5 Menlo, Consolas, monospace;
	}
	.titlebar {
		display: flex;
		align-items: center;
		height: 34px;
		margin-inline: calc(-1 * var(--inset));
		padding-inline: var(--inset);
		border-radius: 11px 11px 0 0;
		border-bottom: 1px solid var(--frame);
		background: color-mix(in srgb, var(--ink) 3%, transparent);
	}
	.titlebar::before {
		content: '';
		width: 8px;
		height: 8px;
		border-radius: 50%;
		color: var(--muted);
		opacity: .55;
		background: currentColor;
		box-shadow: 14px 0, 28px 0;
	}
	.prompt { color: var(--muted); white-space: nowrap }
	.host { color: var(--accent) }
	.prompt b { color: var(--ink); font-weight: 400 }
	h1 { margin: 0; container-type: inline-size }
	.mascot {
		container-type: inline-size;
		width: 100%;
		color: var(--ink);
		opacity: 1;
	}
	.mascot pre {
		transform: scale(.65);
		margin: 0;
		padding: 0;
		font: 1.25cqw/1.2 Consolas, Menlo, "DejaVu Sans Mono", monospace;
		white-space: pre;
		letter-spacing: 0;
		font-variant-ligatures: none;
	}
	.command {
		display: grid;
		gap: .55em;
		padding: .68em .95em .5em;
		border: 1px solid var(--line);
		border-radius: 4px;
		background: color-mix(in srgb, var(--ink) 4%, var(--bg));
		cursor: default;
		transition: border-color .2s, box-shadow .2s, background-color .2s;
	}
	.command:hover {
		border-color: color-mix(in srgb, var(--accent) 55%, var(--line));
	}
	.command:focus-within {
		color: var(--ink);
		border-color: var(--accent);
		background: color-mix(in srgb, var(--ink) 6%, var(--bg));
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent);
	}
	.entry { display: flex; align-items: baseline; gap: .85ch; cursor: text }
	.sigil { color: var(--accent); user-select: none }
	.line { flex: 1; min-width: 0; position: relative }
	textarea {
		display: block;
		width: 100%;
		field-sizing: content;
		min-height: 1.5em;
		max-height: 6em;
		padding: 0;
		margin: 0;
		border: none;
		outline: none;
		resize: none;
		background: transparent;
		font: inherit;
		color: var(--ink);
		caret-color: var(--ink);
	}
	textarea::placeholder { color: var(--muted); opacity: .75 }
	textarea:placeholder-shown { caret-color: transparent; text-indent: 1.55ch }
	textarea:placeholder-shown + .caret {
		position: absolute;
		inset: .14em auto auto 0;
		width: 1ch;
		height: 1.2em;
		background: var(--accent);
		pointer-events: none;
	}
	.meta {
		padding-top: .55em;
		border-top: 1px solid color-mix(in srgb, var(--line) 62%, transparent);
		color: var(--muted);
		font-size: clamp(11px, .72em, 13px);
		line-height: 1;
		letter-spacing: .035em;
	}
	.model { display: flex; align-items: center; gap: .55ch; min-width: 0; white-space: nowrap }
	.model b { color: var(--ink); font-weight: 400 }
	@supports (caret-shape: block) {
		textarea { caret-shape: block }
	}
	.reveal { display: block; overflow: hidden; position: relative }
	.reveal svg { display: block; width: 100cqw }
	@media (prefers-reduced-motion: no-preference) {
		textarea:placeholder-shown + .caret { animation: blink 1.1s step-end infinite }
		@keyframes blink { 50% { opacity: .15 } }
		.reveal { animation: type 1.65s linear }
		.reveal::after {
			content: '';
			position: absolute;
			inset: 0 0 0 auto;
			width: 2px;
			background: currentColor;
			animation: cursor 1.65s step-end forwards;
		}
		@keyframes type {
			0% { width: 0; animation-timing-function: steps(8) }
			66.667% { width: calc(100% * 48 / 67); animation-timing-function: step-end }
			75% { width: calc(100% * 50 / 67); animation-timing-function: steps(3) }
			100% { width: calc(100% * 68 / 67) }
		}
		@keyframes cursor { to { opacity: 0 } }
	}
	.send { display: none }
	@media (max-width: 740px) {
		.terminal {
			width: 100%;
			flex: 1;
			grid-template-rows: auto auto auto 1fr auto;
			gap: 12px;
			margin: 0;
			padding: 0 0 max(18px, env(safe-area-inset-bottom));
			border: 0;
			background: none;
			box-shadow: none;
			font-size: 14px;
		}
		.titlebar, .prefix, .sigil, .caret { display: none }
		.prompt {
			justify-self: end;
			padding: 9px 16px;
			border-radius: 20px 20px 4px 20px;
			background: color-mix(in srgb, var(--accent) 16%, var(--bg));
		}
		.terminal::before {
			content: 'med-000-v1';
			grid-row: 2;
			color: var(--muted);
			font-size: 12px;
		}
		h1, .mascot {
			width: min(90%, 420px);
			padding: 16px;
			background: color-mix(in srgb, var(--ink) 5%, var(--bg));
		}
		h1 { border-radius: 4px 20px 0 0 }
		.mascot {
			align-self: start;
			margin-top: -12px;
			padding-block: 0;
			border-radius: 0 0 20px 20px;
		}
		.command {
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: center;
			padding: 5px 5px 5px 18px;
			border-radius: 28px;
		}
		.meta { display: none }
		textarea, textarea:placeholder-shown { font-size: 16px; text-indent: 0; caret-color: var(--accent) }
		.send {
			display: grid;
			place-items: center;
			width: 44px;
			height: 44px;
			border: none;
			border-radius: 50%;
			background: var(--accent);
			color: var(--bg);
		}
		.send:disabled { opacity: .4; cursor: default }
	}
</style>
