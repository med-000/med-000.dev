<script lang="ts">
	import { onMount } from 'svelte';
	import { profile } from '#lib/content/index.ts';
	import { techGroups } from '#lib/profile/tech-stack.ts';
	import { mediaUrl } from '#lib/content/media.ts';

	let stage: HTMLDivElement;
	let selected = $state('');
	let activeGroup = $state<number | null>(null);

	function showGroup(group: number | null) {
		activeGroup = group;
		selected = '';
	}

	onMount(() => {
		const rings = Array.from(stage.querySelectorAll<HTMLElement>('.ring'));
		const planetsByRing = rings.map(ring => Array.from(ring.querySelectorAll<HTMLElement>('.planet')));
		const paths = Array.from(stage.querySelectorAll<SVGPathElement>('.orbit-lines path'));
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		const orbits = {
			Other:    { radius: .21, tilt: .95, yaw: -.28, speed: 1 / 90 },
			Infra:    { radius: .31, tilt: 1.12, yaw: .34, speed: -1 / 110 },
			Frontend: { radius: .4, tilt: .8, yaw: -.22, speed: 1 / 130 },
			Backend:  { radius: .47, tilt: 1.25, yaw: .42, speed: -1 / 150 }
		};
		const groupOrbits = techGroups.map(group => orbits[group.label]);
		let frame = 0;
		let lastTime = 0;
		let lastWidth = 0;
		let lastHeight = 0;

		function project(groupIndex: number, angle: number, size: number, height: number) {
			const { radius: ratio, tilt, yaw } = groupOrbits[groupIndex];
			const radius = size * ratio;
			const x = radius * Math.cos(angle);
			const y = radius * Math.sin(angle) * Math.cos(tilt);
			const z = radius * Math.sin(angle) * Math.sin(tilt);
			const depth = -x * Math.sin(yaw) + z * Math.cos(yaw);
			const scale = size * 1.4 / (size * 1.4 - depth);
			return {
				x: size / 2 + (x * Math.cos(yaw) + z * Math.sin(yaw)) * scale,
				y: height / 2 + y * scale,
				depth,
				scale,
				radius
			};
		}

		function render(now: number) {
			lastTime = now;
			const size = stage.clientWidth;
			const height = stage.clientHeight;
			if (size !== lastWidth || height !== lastHeight) {
				paths.forEach((path, groupIndex) => {
					const points = Array.from({ length: 181 }, (_, i) => {
						const { x, y } = project(groupIndex, i * Math.PI / 90, size, height);
						return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
					});
					path.setAttribute('d', `${points.join(' ')} Z`);
				});
				lastWidth = size;
				lastHeight = height;
			}
			const time = motion.matches ? 0 : now / 1000;
			planetsByRing.forEach((planets, groupIndex) => {
				planets.forEach((planet, index) => {
					const angle = 2 * Math.PI * (index / planets.length + time * groupOrbits[groupIndex].speed);
					const { x, y, depth, scale, radius } = project(groupIndex, angle, size, height);
					planet.style.left = `${x}px`;
					planet.style.top = `${y}px`;
					planet.style.transform = `translate(-50%, -50%) scale(${scale})`;
					planet.style.opacity = `${.55 + .45 * (depth / radius + 1) / 2}`;
					planet.style.zIndex = `${Math.round(1000 + depth)}`;
				});
			});
			if (!motion.matches) frame = requestAnimationFrame(render);
		}

		function refresh() {
			cancelAnimationFrame(frame);
			render(lastTime || performance.now());
		}
		const observer = new ResizeObserver(refresh);
		observer.observe(stage);
		motion.addEventListener('change', refresh);
		render(performance.now());
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			motion.removeEventListener('change', refresh);
		};
	});
</script>

<div class="about">
	<div class="intro">
		<span class="eyebrow">01 / 私について</span>
		<h1>About</h1>
	</div>

	<section class="universe" aria-label="プロフィールと技術スタック">
		<div class="orbit-stage" bind:this={stage}>
			<svg class="orbit-lines" aria-hidden="true">
				{#each techGroups as group, i}<path class:filtered={activeGroup !== null && activeGroup !== i} />{/each}
			</svg>
			<div class="star">
				<img src={mediaUrl(profile.image)} alt="サングラスのアイコン" />
			</div>
			{#each techGroups as group, i}
				<div class="ring" class:filtered={activeGroup !== null && activeGroup !== i} aria-label={group.label} inert={activeGroup !== null && activeGroup !== i}>
					{#each group.icons as icon}
						<button class="planet" type="button" aria-label={icon.title} data-name={icon.title} onclick={() => selected = icon.title}>
							<svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon.path} /></svg>
						</button>
					{/each}
				</div>
			{/each}
		</div>
		<div class="orbit-key" aria-label="軌道の分類">
			<button type="button" class:active={activeGroup === null} aria-pressed={activeGroup === null} onclick={() => showGroup(null)}>All<small>{techGroups.reduce((count, group) => count + group.icons.length, 0)}</small></button>
			{#each techGroups as group, i}
				<button type="button" class:active={activeGroup === i} aria-pressed={activeGroup === i} onclick={() => showGroup(i)}><span class="key-label"><i class={`key-dot key-${i}`}></i>{group.label}</span><small>{group.icons.length}</small></button>
			{/each}
		</div>
		{#if selected}<p class="selected-name" aria-live="polite">{selected}</p>{/if}
	</section>

</div>

<style>
	.about { --stage-size: min(86vw, 1100px); --stage-height: min(78svh, 750px); display: grid; gap: clamp(64px, 10svh, 120px); max-width: 1440px; margin-inline: auto }
	.intro { position: relative; z-index: 1 }
	.intro .eyebrow { color: var(--muted); font: 12px/1.5 ui-monospace, Menlo, monospace; letter-spacing: .16em }
	.intro h1 { margin: .12em 0 .3em -.05em; font-size: clamp(52px, 5.2vw, 76px); line-height: 1; letter-spacing: -.054em; font-weight: 500 }
	.universe { display: grid; justify-items: center; gap: 16px; min-width: 0; margin-top: -250px }
	.orbit-stage { position: relative; width: var(--stage-size); height: var(--stage-height); max-width: 100%; isolation: isolate; perspective: 1100px }
	.orbit-stage::before { content: ''; position: absolute; inset: 15%; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--ink) 11%, transparent), transparent 65%); filter: blur(30px); pointer-events: none }
	.orbit-lines { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none }
	.orbit-lines path { fill: none; stroke: color-mix(in srgb, var(--ink) 25%, transparent); stroke-width: 1 }
	.orbit-lines path.filtered, .ring.filtered { display: none }
	.star { position: absolute; z-index: 1000; left: 50%; top: 50%; width: 14%; aspect-ratio: 1; transform: translate(-50%, -50%); display: grid; place-items: center }
	.star::before, .star::after { content: ''; position: absolute; inset: -12%; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--ink) 22%, transparent); box-shadow: 0 0 55px color-mix(in srgb, var(--ink) 18%, transparent); pointer-events: none }
	.star::after { inset: -27%; opacity: .35 }
	.star img { width: 100%; aspect-ratio: 1; object-fit: contain; border-radius: 50%; background: white; box-shadow: 0 0 35px color-mix(in srgb, var(--ink) 25%, transparent) }
	.ring { position: absolute; inset: 0; border-radius: 50%; pointer-events: none }
	.planet { position: absolute; width: clamp(27px, 3vw, 38px); height: clamp(27px, 3vw, 38px); display: grid; place-items: center; padding: 0; border-radius: 50%; color: var(--ink); background: var(--bg); border: 1px solid var(--line); pointer-events: auto; cursor: pointer; outline-offset: 3px; will-change: left, top, transform }
	.planet svg { width: 57%; height: 57%; fill: currentColor }
	.planet::after { content: attr(data-name); position: absolute; left: 50%; bottom: calc(100% + 9px); transform: translateX(-50%); padding: 5px 8px; border-radius: 5px; background: var(--ink); color: var(--bg); font: 11px/1.3 ui-monospace, Menlo, monospace; white-space: nowrap; opacity: 0; pointer-events: none }
	.planet:is(:hover, :focus-visible) { z-index: 4; border-color: var(--ink) }
	.planet:is(:hover, :focus-visible)::after { opacity: 1 }
	.selected-name { min-height: 1.5em; margin: 0; color: var(--ink); font: 12px/1.5 ui-monospace, Menlo, monospace }
	.orbit-key { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; color: var(--muted); font: 12px ui-monospace, Menlo, monospace }
	.orbit-key button { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 7px 12px; border: 1px solid transparent; border-radius: 18px; background: transparent; color: inherit; font: inherit; cursor: pointer }
	.orbit-key button:is(:hover, :focus-visible, .active) { color: var(--ink); border-color: var(--line); background: var(--surface-subtle) }
	.key-label { display: inline-flex; align-items: center; gap: 8px }
	.orbit-key small { font-size: 10px; opacity: .6 }
	.key-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--ink); opacity: .65 }
	.key-1 { opacity: .5 }.key-2 { opacity: .35 }.key-3 { opacity: .2 }
	@media (max-width: 740px) {
		.about { --stage-size: min(92vw, 600px); --stage-height: var(--stage-size); gap: 72px }
		.universe { margin-top: -80px }
		.intro h1 { font-size: clamp(48px, 11vw, 70px) }
		.planet { width: 24px; height: 24px }
		.orbit-key { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); width: min(100%, 340px); gap: 8px; font-size: 12px }
		.orbit-key button { width: 100%; min-height: 44px; justify-content: space-between; padding: 10px 14px; border-color: var(--line); border-radius: 12px; background: var(--surface-subtle); text-align: left }
		.orbit-key button:first-child { grid-column: 1 / -1 }
		.orbit-key button.active { border-color: var(--ink); background: var(--ink); color: var(--bg) }
		.orbit-key button.active .key-dot { background: var(--bg); opacity: 1 }
	}
</style>
