import { create_server } from './index.js';
const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	app_dir: "_app",
	app_path: "_app",
	assets: new Set(["help/add-note.webm","help/api.webm","help/audio.webm","help/browse.webm","help/brush-size.webm","help/brush.webm","help/bulk.webm","help/captions.webm","help/card-motion.webm","help/copy-link.webm","help/custom-margins.webm","help/decision.webm","help/dock.webm","help/erase.webm","help/file-path.webm","help/find-file.webm","help/find-originals.webm","help/focus.webm","help/glide.webm","help/guides.webm","help/inspect.webm","help/instagram.webm","help/layout.webm","help/line.webm","help/loop.webm","help/move-guides.webm","help/move-shapes.webm","help/navigation.webm","help/older.webm","help/open-original.webm","help/pause-hide.webm","help/pen-tools.webm","help/pins.webm","help/protect.webm","help/queue.webm","help/reference.webm","help/reply.webm","help/restore.webm","help/ruler-grids.webm","help/rulers.webm","help/scribe.webm","help/seek.webm","help/smart-snap.webm","help/snap-shapes.webm","help/snap-spacing.webm","help/snap-text.webm","help/social-ads.webm","help/speed.webm","help/stars.webm","help/storage.webm","help/straight-pen.webm","help/text-move.webm","help/text.webm","help/tool-groups.webm","help/versions.webm","help/wipe.webm","icon.svg","manifest.webmanifest","robots.txt"]),
	mime_types: {".webm":"video/webm",".svg":"image/svg+xml",".webmanifest":"application/manifest+json",".txt":"text/plain"},
	client: {start:"_app/immutable/entry/start.BwWRnCg5.js",app:"_app/immutable/entry/app.CMvQAkuo.js",imports:["_app/immutable/entry/start.BwWRnCg5.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DUTjbZNf.js","_app/immutable/chunks/Dr6XBEkN.js","_app/immutable/chunks/qsImDrR-.js","_app/immutable/chunks/BgnYAQTN.js","_app/immutable/chunks/zkE9C6I-.js","_app/immutable/entry/app.CMvQAkuo.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
	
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
			id: "/api/local-media",
			pattern: /^\/api\/local-media\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/local-media/_server.ts.js'))
		},
		{
			id: "/api/local-paths",
			pattern: /^\/api\/local-paths\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/local-paths/_server.ts.js'))
		},
		{
			id: "/api/originals",
			pattern: /^\/api\/originals\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/originals/_server.ts.js'))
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
			id: "/api/projects/[pid]/assets/[aid]/transcript",
			pattern: /^\/api\/projects\/([^/]+?)\/assets\/([^/]+?)\/transcript\/?$/,
			params: [{"name":"pid","optional":false,"rest":false,"chained":false},{"name":"aid","optional":false,"rest":false,"chained":false}],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/projects/_pid_/assets/_aid_/transcript/_server.ts.js'))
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