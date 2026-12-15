import {
	siTypescript, siJavascript, siHtml5, siCss, siTailwindcss, siNextdotjs,
	siReact, siVite, siSvelte, siShadcnui, siGo, siPython, siOpenjdk,
	siGraphql, siFastapi, siDjango, siSqlalchemy, siAlchemy, siPostgresql,
	siSqlite, siMysql, siRedis, siCloudflareworkers, siCloudflare, siUbuntu,
	siDocker, siGithubactions, siNginx, siGit, siGithub, siFigma, siUv,
	siClaudecode, siScikitlearn
} from 'simple-icons';

export const techGroups = [
	{
		label: 'Frontend' as const,
		icons: [siTypescript, siJavascript, siHtml5, siCss, siTailwindcss, siNextdotjs, siReact, siVite, siSvelte, siShadcnui]
	},
	{
		label: 'Backend' as const,
		icons: [siGo, siPython, { title: 'Java', path: siOpenjdk.path }, siGraphql, siFastapi, siDjango, siSqlalchemy, siAlchemy, siPostgresql, siSqlite, siMysql, siRedis]
	},
	{
		label: 'Infra' as const,
		icons: [siCloudflareworkers, siCloudflare, { title: 'Ubuntu Server', path: siUbuntu.path }, siDocker, siGithubactions, siNginx]
	},
	{
		label: 'Other' as const,
		icons: [siGit, siGithub, siFigma, siUv, siClaudecode, siScikitlearn]
	}
];
