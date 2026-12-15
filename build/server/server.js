import { create_server } from './index.js';
const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	app_dir: "_app",
	app_path: "_app",
	assets: new Set(["help/brush.webm","help/find-file.webm","help/line.webm","help/text.webm","help/tool-groups.webm","icon.svg","manifest.webmanifest","robots.txt"]),
	mime_types: {".webm":"video/webm",".svg":"image/svg+xml",".webmanifest":"application/manifest+json",".txt":"text/plain"},
	client: {start:"_app/immutable/entry/start.Oot5OIUA.js",app:"_app/immutable/entry/app.D9UTP2S7.js",imports:["_app/immutable/entry/start.Oot5OIUA.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/DEZ0O5ZI.js","_app/immutable/chunks/CI3hBJrc.js","_app/immutable/chunks/rbDurYLB.js","_app/immutable/chunks/DQhO5QJH.js","_app/immutable/entry/app.D9UTP2S7.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
	
	nodes: [
		__memo(() => import('./nodes/0.js')),
		__memo(() => import('./nodes/1.js')),
		__memo(() => import('./nodes/2.js')),
		__memo(() => import('./nodes/3.js')),
		__memo(() => import('./nodes/4.js')),
		__memo(() => import('./nodes/5.js')),
		__memo(() => import('./nodes/6.js'))
	],
	remotes: {
		
	},
	routes: [
		{
			id: "/",
			pattern: /^\/$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 2 },
			endpoint: null
		},
		{
			id: "/api/events",
			pattern: /^\/api\/events\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/events/_server.ts.js'))
		},
		{
			id: "/api/favorites",
			pattern: /^\/api\/favorites\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/favorites/_server.ts.js'))
		},
		{
			id: "/api/info",
			pattern: /^\/api\/info\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/info/_server.ts.js'))
		},
		{
			id: "/api/projects",
			pattern: /^\/api\/projects\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/projects/_server.ts.js'))
		},
		{
			id: "/api/projects/[pid]",
			pattern: /^\/api\/projects\/([^/]+?)\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false}],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/projects/_pid_/_server.ts.js'))
		},
		{
			id: "/api/projects/[pid]/assets/[aid]",
			pattern: /^\/api\/projects\/([^/]+?)\/assets\/([^/]+?)\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false},{"name":"aid","optional":false,"rest":false,"chained":false}],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/projects/_pid_/assets/_aid_/_server.ts.js'))
		},
		{
			id: "/api/projects/[pid]/assets/[aid]/local-file",
			pattern: /^\/api\/projects\/([^/]+?)\/assets\/([^/]+?)\/local-file\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false},{"name":"aid","optional":false,"rest":false,"chained":false}],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/projects/_pid_/assets/_aid_/local-file/_server.ts.js'))
		},
		{
			id: "/api/projects/[pid]/assets/[aid]/references",
			pattern: /^\/api\/projects\/([^/]+?)\/assets\/([^/]+?)\/references\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false},{"name":"aid","optional":false,"rest":false,"chained":false}],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/projects/_pid_/assets/_aid_/references/_server.ts.js'))
		},
		{
			id: "/api/projects/[pid]/comments",
			pattern: /^\/api\/projects\/([^/]+?)\/comments\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false}],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/projects/_pid_/comments/_server.ts.js'))
		},
		{
			id: "/api/projects/[pid]/comments/[cid]",
			pattern: /^\/api\/projects\/([^/]+?)\/comments\/([^/]+?)\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false},{"name":"cid","optional":false,"rest":false,"chained":false}],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/projects/_pid_/comments/_cid_/_server.ts.js'))
		},
		{
			id: "/api/projects/[pid]/upload",
			pattern: /^\/api\/projects\/([^/]+?)\/upload\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false}],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/projects/_pid_/upload/_server.ts.js'))
		},
		{
			id: "/api/storage",
			pattern: /^\/api\/storage\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/storage/_server.ts.js'))
		},
		{
			id: "/media/[pid]/[aid]/[file]",
			pattern: /^\/media\/([^/]+?)\/([^/]+?)\/([^/]+?)\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false},{"name":"aid","optional":false,"rest":false,"chained":false},{"name":"file","optional":false,"rest":false,"chained":false}],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/media/_pid_/_aid_/_file_/_server.ts.js'))
		},
		{
			id: "/p/[pid]",
			pattern: /^\/p\/([^/]+?)\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,], errors: [1,], leaf: 3 },
			endpoint: null
		},
		{
			id: "/p/[pid]/a/[aid]",
			pattern: /^\/p\/([^/]+?)\/a\/([^/]+?)\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false},{"name":"aid","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,], errors: [1,], leaf: 4 },
			endpoint: null
		},
		{
			id: "/p/[pid]/a/[aid]/compare",
			pattern: /^\/p\/([^/]+?)\/a\/([^/]+?)\/compare\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false},{"name":"aid","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,], errors: [1,], leaf: 5 },
			endpoint: null
		},
		{
			id: "/whats-new",
			pattern: /^\/whats-new\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 6 },
			endpoint: null
		}
	],
	prerendered_routes: new Set([]),
	matchers: async () => {
		return {};
	},
	server_assets: {}
}
})();
export const server = create_server(manifest);