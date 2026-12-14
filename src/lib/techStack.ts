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
		label: 'Frontend',
		icons: [siTypescript, siJavascript, siHtml5, siCss, siTailwindcss, siNextdotjs, siReact, siVite, siSvelte, siShadcnui]
	},
	{
		label: 'Backend',
		icons: [siGo, siPython, { title: 'Java', path: siOpenjdk.path }, siGraphql, siFastapi, siDjango, siSqlalchemy, siAlchemy, siPostgresql, siSqlite, siMysql, siRedis]
	},
	{
		label: 'Infra',
		icons: [siCloudflareworkers, siCloudflare, { title: 'Ubuntu Server', path: siUbuntu.path }, siDocker, siGithubactions, siNginx]
	},
	{
		label: 'Other',
		icons: [siGit, siGithub, siFigma, siUv, siClaudecode, siScikitlearn]
	}
];
