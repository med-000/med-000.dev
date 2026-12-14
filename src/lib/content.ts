export const profile = {
	title: 'Riki Maeda',
	affiliation: '東京電機大学 情報システム工学科',
	image: '/my_glass_icon_small.png',
	summary: '前の田んぼ、前田力樹\nしっぽりweb開発'
};

// ISO dates sort chronologically. Use the event month for timeline entries.
function newestFirst<T extends { date: string }>(entries: T[]) {
	return entries.sort((a, b) => b.date.localeCompare(a.date));
}

export const works = newestFirst([
	{
		date: '2026-12-14',
		title: 'cosmedrk.dev',
		image: '/previews/cosmedrk.png',
		alt: '月をドットで描いた cosmedrk.dev のトップ画面',
		href: '/',
		summary: '月・土星・ブラックホールをドットで描いた個人ポートフォリオ。SvelteKit と TypeScript で制作しています。'
	},
	{
		date: '2026-04-16',
		title: 'med_portfolio',
		image: '/previews/portfolio.png',
		alt: 'med_portfolio のトップ画面',
		href: 'https://med-000.dev/',
		summary: 'Notion を CMS として使い、制作物や活動記録を更新できるポートフォリオ。'
	},
	{
		date: '2026-03-31',
		title: 'XDrop',
		image: '/previews/xdrop.png',
		alt: 'XDrop のホーム画面',
		href: 'https://github.com/med-000/XDrop',
		summary: 'WebRTC を使って、端末間でファイルやテキストを送受信する Web アプリ。'
	}
]);

export const background = newestFirst([
	{
		date: '2026-03', icon: '📡', tags: ['WebRTC', 'Go', 'Next.js'],
		title: 'XDrop の開発',
		summary: 'Next.js と Go を使い、WebRTC でファイルを送受信できるアプリを開発しました。'
	},
	{
		date: '2026-01', icon: '💻', tags: ['Go', 'MySQL', 'Redis'],
		title: 'サイバーエージェントでのインターン',
		summary: '3月まで、Go のインターンシップ「Go College」に参加しました。'
	},
	{
		date: '2025-11', icon: '🎟️', tags: ['Python', 'Django'],
		title: '文化祭の電子スタンプラリー開発',
		summary: '複数のサークルを巡る電子スタンプラリーを開発しました。'
	},
	{
		date: '2025-10', icon: '🌐', tags: ['Docker', 'BIND'],
		title: '権威 DNS サーバーの構築',
		summary: 'VPS 上に BIND と Docker で権威 DNS サーバーを構築し、運用しました。'
	}
]);

export const articles = newestFirst([
	{
		date: '2026-12-14',
		title: '月の光と、文字の余白',
		image: '/moon.png',
		summary: '画面の幅に合わせて、月と見出しの位置をどう決めたか。',
		paragraphs: [
			'このサイトの詳細ページでは、月の輪郭に沿って光が差しています。月を右に寄せると、左には星が数個だけ浮かぶ、暗い空が残ります。そこに見出しを置きました。',
			'小さな画面では、月を少し上へ。文字と月の明るい部分が重ならないように、画面の幅に合わせて構図を変えています。'
		]
	},
	{
		date: '2026-11-05',
		title: 'mujocoを使ってso-arm101を動かしてみる~1.setup編~',
		image: '/previews/4e84b151535449.png',
		href: 'https://zenn.dev/med/articles/4e84b151535449',
		summary: 'MuJoCo で SO-ARM101 を動かすための環境構築について書きました。'
	},
	{
		date: '2026-03-29',
		image: '/previews/103e006353c143.png',
		title: 'WebRTCを用いてファイル送信アプリを作ってみた',
		summary: 'XDrop の開発について Zenn に書きました。',
		href: 'https://zenn.dev/med/articles/103e006353c143'
	}
]);
