<script lang="ts">
	import { profile } from '#lib/content.ts';
</script>

<img class="portrait" src={profile.image} width="128" height="128" alt="サングラスのアイコン" />
<h2>{profile.title}</h2>
<p class="affiliation">{profile.affiliation}</p>
<p>{profile.summary}</p>
<p>ここでは、作ったものと、その過程で考えたことを紹介しています。</p>
<a href="/article">制作メモを読む　↗</a>
