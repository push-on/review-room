import { r as json } from "./exports.js";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { EventEmitter } from "node:events";
// src/lib/server/core.js
var VERSION = "2.0.0";
var STATUSES = [
	"needs-review",
	"in-progress",
	"changes",
	"approved"
];
var VIDEO_EXT = [
	".mp4",
	".mov",
	".webm",
	".m4v"
];
var TOOLS = [
	"pen",
	"arrow",
	"rect",
	"ellipse"
];
var SAFE = /^[a-z0-9][a-z0-9-]{0,63}$/;
var MIME = {
	".mp4": "video/mp4",
	".m4v": "video/mp4",
	".mov": "video/quicktime",
	".webm": "video/webm",
	".jpg": "image/jpeg"
};
var HttpError = class extends Error {
	/** @param {number} code @param {string} msg */
	constructor(code, msg) {
		super(msg);
		this.code = code;
	}
};
var now = () => {
	const d = /* @__PURE__ */ new Date(), p = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
var newId = () => crypto.randomBytes(5).toString("hex");
/** @param {string} s @param {Iterable<string>} [taken] */
function slug(s, taken = []) {
	const set = new Set(taken);
	const base = String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/, "") || "item";
	let out = base, i = 2;
	while (set.has(out)) out = `${base}-${i++}`;
	return out;
}
/** @param {any} v @param {number} [lo] @param {number} [hi] */
function num(v, lo, hi) {
	if (v === null || v === void 0 || v === "") return null;
	let f = Number(v);
	if (!Number.isFinite(f)) return null;
	if (lo !== void 0) f = Math.max(lo, f);
	if (hi !== void 0) f = Math.min(hi, f);
	return f;
}
var which = (exe) => {
	return spawnSync(process.platform === "win32" ? "where" : "which", [exe], { encoding: "utf8" }).status === 0 ? exe : null;
};
var _ff = null;
var ff = () => _ff ??= {
	ffmpeg: which("ffmpeg"),
	ffprobe: which("ffprobe")
};
/** @param {string} file */
function probe(file) {
	if (!ff().ffprobe) return {};
	const r = spawnSync("ffprobe", [
		"-v",
		"error",
		"-select_streams",
		"v:0",
		"-show_entries",
		"stream=width,height,r_frame_rate:format=duration",
		"-of",
		"json",
		file
	], {
		encoding: "utf8",
		timeout: 6e4
	});
	try {
		const j = JSON.parse(r.stdout || "{}"), s = (j.streams || [{}])[0] || {};
		const [a, b] = String(s.r_frame_rate || "0/1").split("/").map(Number);
		const fps = b ? a / b : 0;
		/** @type {Record<string, number>} */
		const info = {
			w: s.width,
			h: s.height,
			dur: Math.round(Number(j.format?.duration || 0) * 1e3) / 1e3
		};
		if (fps >= 1 && fps <= 240) info.fps = Math.round(fps * 1e3) / 1e3;
		return Object.fromEntries(Object.entries(info).filter(([, v]) => v));
	} catch {
		return {};
	}
}
/** @param {string} src @param {string} dst @param {number} [dur] */
function makePoster(src, dst, dur) {
	if (!ff().ffmpeg) return false;
	const t = Math.min(1, (dur || 0) / 3);
	spawnSync("ffmpeg", [
		"-nostdin",
		"-v",
		"error",
		"-y",
		"-ss",
		t.toFixed(2),
		"-i",
		src,
		"-frames:v",
		"1",
		"-vf",
		"scale=640:640:force_original_aspect_ratio=decrease",
		"-q:v",
		"4",
		dst
	], { timeout: 12e4 });
	return fs.existsSync(dst);
}
/** @param {string} file @param {() => any} fn */
function withLock(file, fn) {
	const end = Date.now() + 15e3;
	let fd;
	for (;;) try {
		fd = fs.openSync(file, "wx");
		break;
	} catch (e) {
		if (e.code !== "EEXIST") throw e;
		try {
			if (Date.now() - fs.statSync(file).mtimeMs > 6e4) fs.unlinkSync(file);
		} catch {}
		if (Date.now() > end) throw new HttpError(503, "the data folder is locked by another process");
		Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15);
	}
	try {
		return fn();
	} finally {
		fs.closeSync(fd);
		try {
			fs.unlinkSync(file);
		} catch {}
	}
}
var Store = class Store {
	/** @param {string} root */
	constructor(root) {
		this.root = path.resolve(root);
		fs.mkdirSync(path.join(this.root, "projects"), { recursive: true });
	}
	/** @param {string} pid */
	pdir(pid) {
		return path.join(this.root, "projects", pid);
	}
	ids() {
		const dir = path.join(this.root, "projects");
		return fs.readdirSync(dir).filter((d) => SAFE.test(d) && fs.existsSync(path.join(dir, d, "project.json"))).sort();
	}
	/** @param {string} pid @returns {any} */
	load(pid) {
		if (!SAFE.test(pid || "")) return null;
		const f = path.join(this.pdir(pid), "project.json");
		if (!fs.existsSync(f)) return null;
		for (let i = 0;; i++) try {
			return JSON.parse(fs.readFileSync(f, "utf8"));
		} catch (e) {
			if (i > 5) throw e;
		}
	}
	/** @param {string} pid */
	require(pid) {
		const p = this.load(pid);
		if (!p) throw new HttpError(404, `no project '${pid}'`);
		return p;
	}
	/** @param {any} p */
	_save(p) {
		const d = this.pdir(p.id);
		fs.mkdirSync(d, { recursive: true });
		p.rev = (p.rev || 0) + 1;
		p.updated = now();
		const tmp = path.join(d, "project.json.tmp");
		fs.writeFileSync(tmp, JSON.stringify(p, null, 1), "utf8");
		fs.renameSync(tmp, path.join(d, "project.json"));
	}
	/** Load, change and save one project under the lock. @template T @param {string} pid @param {(p: any) => T} fn @returns {T} */
	edit(pid, fn) {
		return withLock(path.join(this.root, ".lock"), () => {
			const p = this.require(pid);
			const out = fn(p);
			this._save(p);
			return out;
		});
	}
	/** @param {string} name */
	findProject(name) {
		name = String(name || "").trim();
		for (const id of this.ids()) {
			const p = this.load(id);
			if (p && (id === name || String(p.title).toLowerCase() === name.toLowerCase())) return p;
		}
		return null;
	}
	/** @param {any} p @param {string} aid */
	static asset(p, aid) {
		const a = p.assets.find((a) => a.id === aid);
		if (!a) throw new HttpError(404, `no asset '${aid}' in '${p.id}'`);
		return a;
	}
	/** @param {any} a @param {any} [n] */
	static version(a, n) {
		if (!a.versions.length) throw new HttpError(404, "asset has no versions");
		if (!n) return a.versions[a.versions.length - 1];
		const v = a.versions.find((v) => v.n === Number(n));
		if (!v) throw new HttpError(404, `no version ${n}`);
		return v;
	}
	/** @param {string} cid */
	findComment(cid) {
		for (const id of this.ids()) {
			const p = this.load(id);
			const c = p.comments.find((c) => c.id === cid);
			if (c) return {
				p,
				c
			};
		}
		throw new HttpError(404, `no comment '${cid}'`);
	}
	/** @param {string} title */
	create(title) {
		title = String(title || "").trim().slice(0, 120);
		if (!title) throw new HttpError(400, "title required");
		return withLock(path.join(this.root, ".lock"), () => {
			const p = {
				id: slug(title, this.ids()),
				title,
				created: now(),
				assets: [],
				comments: []
			};
			this._save(p);
			return p;
		});
	}
	/** Adds a video as a new asset, or as the next version of `asset`. @param {string} pid @param {string} src @param {string} name @param {{asset?: string|null, title?: string|null, move?: boolean}} [o] */
	addVideo(pid, src, name, o = {}) {
		const ext = path.extname(name).toLowerCase();
		if (!VIDEO_EXT.includes(ext)) throw new HttpError(400, `unsupported file type '${ext}' (use ${VIDEO_EXT.join(", ")})`);
		this.require(pid);
		const info = probe(src);
		const stage = path.join(this.pdir(pid), "media", ".incoming");
		fs.mkdirSync(stage, { recursive: true });
		const tmp = path.join(stage, newId() + ext);
		if (o.move) try {
			fs.renameSync(src, tmp);
		} catch {
			fs.copyFileSync(src, tmp);
			fs.unlinkSync(src);
		}
		else fs.copyFileSync(src, tmp);
		/** @type {any} */
		let a, v, dir, file;
		try {
			({a, v, dir, file} = this.edit(pid, (p) => {
				let a = o.asset ? Store.asset(p, o.asset) : null;
				if (!a) {
					const t = String(o.title || path.basename(name, path.extname(name))).trim().slice(0, 120) || "Untitled";
					a = {
						id: slug(t, p.assets.map((x) => x.id)),
						title: t,
						created: now(),
						versions: []
					};
					p.assets.push(a);
				}
				const n = Math.max(0, ...a.versions.map((v) => v.n)) + 1;
				const dir = path.join(this.pdir(pid), "media", a.id);
				fs.mkdirSync(dir, { recursive: true });
				const file = path.join(dir, `v${n}${ext}`);
				fs.renameSync(tmp, file);
				/** @type {any} */
				const v = {
					n,
					file: `v${n}${ext}`,
					name: path.basename(name),
					created: now(),
					size: fs.statSync(file).size,
					status: "needs-review",
					...info
				};
				a.versions.push(v);
				if (info.fps) a.fps = info.fps;
				return {
					a,
					v,
					dir,
					file
				};
			}));
		} finally {
			try {
				fs.unlinkSync(tmp);
			} catch {}
		}
		if (makePoster(file, path.join(dir, `v${v.n}.jpg`), v.dur)) {
			this.edit(pid, (p) => {
				Store.version(Store.asset(p, a.id), v.n).poster = `v${v.n}.jpg`;
			});
			v.poster = `v${v.n}.jpg`;
		}
		return {
			asset: a.id,
			v: v.n
		};
	}
	/** Moves an asset (or one version) to <root>/trash. Nothing is deleted. @param {string} pid @param {string} aid @param {any} [n] */
	trash(pid, aid, n) {
		return this.edit(pid, (p) => {
			const a = Store.asset(p, aid);
			const dst = path.join(this.root, "trash", `${now().replace(/[: ]/g, "-")}-${pid}-${aid}`);
			fs.mkdirSync(dst, { recursive: true });
			const src = path.join(this.pdir(pid), "media", aid);
			let gone;
			if (n) {
				const v = Store.version(a, n);
				if (fs.existsSync(src)) {
					for (const f of fs.readdirSync(src)) if (f.startsWith(`v${v.n}.`)) fs.renameSync(path.join(src, f), path.join(dst, f));
				}
				a.versions = a.versions.filter((x) => x !== v);
				gone = p.comments.filter((c) => c.asset === aid && c.v === v.n);
			} else {
				if (fs.existsSync(src)) fs.renameSync(src, path.join(dst, "media"));
				a.versions = [];
				gone = p.comments.filter((c) => c.asset === aid);
			}
			fs.writeFileSync(path.join(dst, "removed.json"), JSON.stringify({
				asset: a,
				comments: gone
			}, null, 1));
			p.comments = p.comments.filter((c) => !gone.includes(c));
			if (!a.versions.length) p.assets = p.assets.filter((x) => x !== a);
		});
	}
	/** @param {string} pid @param {string} aid @param {string} status @param {any} [n] */
	setStatus(pid, aid, status, n) {
		status = !status || status === "none" ? "" : status;
		if (status && !STATUSES.includes(status)) throw new HttpError(400, `status must be one of ${STATUSES.join(", ")} or none`);
		return this.edit(pid, (p) => {
			const v = Store.version(Store.asset(p, aid), n);
			v.status = status;
			v.status_at = now();
			return v;
		});
	}
	/** @param {string} pid @param {string} aid @param {string} title */
	renameAsset(pid, aid, title) {
		return this.edit(pid, (p) => {
			Store.asset(p, aid).title = String(title || "").trim().slice(0, 120) || aid;
		});
	}
	/** @param {string} pid @param {string} title */
	renameProject(pid, title) {
		title = String(title || "").trim().slice(0, 120);
		if (!title) throw new HttpError(400, "title required");
		return this.edit(pid, (p) => {
			p.title = title;
		});
	}
	/** @param {any} d */
	static cleanDraw(d) {
		const out = [];
		for (const s of Array.isArray(d) ? d.slice(0, 100) : []) {
			if (!s || typeof s !== "object" || !TOOLS.includes(s.tool)) continue;
			const pts = [];
			for (const q of Array.isArray(s.pts) ? s.pts.slice(0, 2e3) : []) {
				if (!Array.isArray(q) || q.length !== 2) continue;
				const x = num(q[0], 0, 1), y = num(q[1], 0, 1);
				if (x !== null && y !== null) pts.push([Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]);
			}
			if (pts.length < 2) continue;
			const c = typeof s.c === "string" && /^#[0-9a-fA-F]{3,8}$/.test(s.c) ? s.c : "#ff3b30";
			const w = num(s.w, 1, 4);
			out.push({
				tool: s.tool,
				c,
				w: w ? Math.round(w) : 2,
				pts: s.tool === "pen" ? pts : [pts[0], pts[pts.length - 1]]
			});
		}
		return out;
	}
	/** Pins: [{x, y, note}] (0-1 frame fractions), up to 20 per comment. @param {any} d */
	static cleanPins(d) {
		const out = [];
		for (const q of Array.isArray(d) ? d.slice(0, 20) : []) {
			const x = num(q?.x, 0, 1), y = num(q?.y, 0, 1);
			if (x === null || y === null) continue;
			out.push({
				x: Math.round(x * 1e4) / 1e4,
				y: Math.round(y * 1e4) / 1e4,
				note: String(q.note || "").trim().slice(0, 500)
			});
		}
		return out;
	}
	/** A comment's pins (older comments only have x/y). @param {any} c @returns {{x: number, y: number, note: string}[]} */
	static pinsOf(c) {
		return c.pins?.length ? c.pins : c.x !== null && c.x !== void 0 ? [{
			x: c.x,
			y: c.y,
			note: ""
		}] : [];
	}
	/** @param {string} pid @param {any} d */
	addComment(pid, d) {
		let pins = Store.cleanPins(d.pins);
		if (!pins.length && num(d.x) !== null && num(d.y) !== null) pins = Store.cleanPins([{
			x: d.x,
			y: d.y
		}]);
		const text = String(d.text || "").trim().slice(0, 5e3);
		if (!text && !pins.some((q) => q.note)) throw new HttpError(400, "text required");
		return this.edit(pid, (p) => {
			const a = Store.asset(p, d.asset), v = Store.version(a, d.v);
			const c = {
				id: newId(),
				asset: a.id,
				v: v.n,
				t: Math.round((num(d.t, 0) || 0) * 1e3) / 1e3,
				x: pins[0]?.x ?? null,
				y: pins[0]?.y ?? null,
				pins,
				draw: Store.cleanDraw(d.draw),
				text,
				author: String(d.author || "Reviewer").trim().slice(0, 40) || "Reviewer",
				status: "open",
				created: now(),
				replies: []
			};
			p.comments.push(c);
			return c;
		});
	}
	/** @param {string} pid @param {string} cid @param {any} d @param {boolean} [canEditAny] */
	patchComment(pid, cid, d, canEditAny = true) {
		return this.edit(pid, (p) => {
			const c = p.comments.find((c) => c.id === cid);
			if (!c) throw new HttpError(404, `no comment '${cid}'`);
			const by = String(d.author || d.by || "").trim().slice(0, 40);
			if (d.status === "open" || d.status === "resolved") {
				c.status = d.status;
				c.status_by = by || null;
			}
			if (d.text) {
				if (!canEditAny && by !== c.author) throw new HttpError(403, "only the author can edit this comment");
				c.text = String(d.text).trim().slice(0, 5e3);
				c.edited = now();
			}
			if (d.reply) (c.replies ||= []).push({
				id: newId(),
				author: by || "Guest",
				text: String(d.reply).trim().slice(0, 5e3),
				created: now()
			});
			return c;
		});
	}
	/** @param {string} pid @param {string} cid */
	deleteComment(pid, cid) {
		return this.edit(pid, (p) => {
			const n = p.comments.length;
			p.comments = p.comments.filter((c) => c.id !== cid);
			if (p.comments.length === n) throw new HttpError(404, `no comment '${cid}'`);
		});
	}
	/** @param {any} p */
	summary(p) {
		const last = [...p.assets].reverse().find((a) => a.versions.length);
		const pv = last?.versions[last.versions.length - 1];
		return {
			id: p.id,
			title: p.title,
			updated: p.updated,
			assets: p.assets.length,
			open: p.comments.filter((c) => c.status === "open").length,
			poster: pv?.poster ? `/media/${p.id}/${last.id}/${pv.poster}` : null
		};
	}
	/** @param {boolean} [renew] */
	key(renew = false) {
		const f = path.join(this.root, "config.json");
		const cfg = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
		if (renew || !cfg.key) {
			cfg.key = newId() + newId();
			fs.writeFileSync(f, JSON.stringify(cfg, null, 1));
		}
		return cfg.key;
	}
	/** The commented frame as a JPEG (pin and box-like marks outlined). Needs ffmpeg. @param {string} cid @param {string} out */
	frame(cid, out) {
		if (!ff().ffmpeg) throw new HttpError(501, "ffmpeg is not on PATH");
		const { p, c } = this.findComment(cid);
		const v = Store.version(Store.asset(p, c.asset), c.v);
		const vf = [];
		for (const q of Store.pinsOf(c)) vf.push(`drawbox=x=iw*${q.x}-24:y=ih*${q.y}-24:w=48:h=48:color=red@0.9:t=6`);
		for (const s of c.draw) {
			const [[x1, y1], [x2, y2]] = [s.pts[0], s.pts[s.pts.length - 1]];
			const xs = s.tool === "pen" ? s.pts.map((q) => q[0]) : [x1, x2], ys = s.tool === "pen" ? s.pts.map((q) => q[1]) : [y1, y2];
			const [l, r, t, b] = [
				Math.min(...xs),
				Math.max(...xs),
				Math.min(...ys),
				Math.max(...ys)
			];
			vf.push(`drawbox=x=iw*${l}:y=ih*${t}:w=iw*${Math.max(.01, r - l)}:h=ih*${Math.max(.01, b - t)}:color=red@0.8:t=4`);
		}
		const r = spawnSync("ffmpeg", [
			"-nostdin",
			"-v",
			"error",
			"-y",
			"-ss",
			String(c.t),
			"-i",
			path.join(this.pdir(p.id), "media", c.asset, v.file),
			"-frames:v",
			"1",
			...vf.length ? ["-vf", vf.join(",")] : [],
			out
		], { encoding: "utf8" });
		if (r.status !== 0) throw new HttpError(500, r.stderr || "ffmpeg failed");
		return {
			file: out,
			comment: c,
			project: p.id
		};
	}
};
/** Watches the data folder and emits ('change', projectId) whenever a project.json is written, by anyone. */
function watch(store) {
	const bus = new EventEmitter();
	bus.setMaxListeners(0);
	/** @type {Map<string, NodeJS.Timeout>} */
	const pending = /* @__PURE__ */ new Map();
	const fire = (pid) => {
		clearTimeout(pending.get(pid));
		pending.set(pid, setTimeout(() => {
			pending.delete(pid);
			bus.emit("change", pid);
		}, 30));
	};
	try {
		fs.watch(path.join(store.root, "projects"), { recursive: true }, (_e, f) => {
			const m = String(f || "").split(/[\\/]/);
			if (m.length === 2 && m[1] === "project.json" && SAFE.test(m[0])) fire(m[0]);
		});
	} catch {
		/** @type {Record<string, number>} */
		const seen = {};
		setInterval(() => {
			for (const id of store.ids()) {
				const m = fs.statSync(path.join(store.pdir(id), "project.json")).mtimeMs;
				if (seen[id] && seen[id] !== m) fire(id);
				seen[id] = m;
			}
		}, 500).unref();
	}
	return bus;
}
var defaultRoot = () => process.env.REVIEWROOM_DATA || path.resolve(process.cwd(), "data");
// src/lib/server/app.ts
var g = globalThis;
var store = g.__rrStore ??= new Store(defaultRoot());
var bus = g.__rrBus ??= watch(store);
var SHARE = process.env.REVIEWROOM_SHARE === "1";
/** Wraps an endpoint so HttpError becomes a JSON error response. */
function route(fn) {
	return async (e) => {
		try {
			return await fn(e);
		} catch (err) {
			if (err instanceof HttpError) return json({ error: err.message }, { status: err.code });
			throw err;
		}
	};
}
/** Writes must come from this app's own pages with a content type a cross-site form can't send. */
function guardWrite(e, kinds = ["application/json"]) {
	const origin = e.request.headers.get("origin");
	if (origin) {
		let host = "";
		try {
			host = new URL(origin).host;
		} catch {}
		if (host !== e.request.headers.get("host")) throw new HttpError(403, "cross-site request refused");
	}
	const ct = (e.request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
	if (!kinds.some((k) => ct === k || k.endsWith("/") && ct.startsWith(k))) throw new HttpError(415, `Content-Type must be ${kinds.join(" or ")}`);
}
function needOwner(e) {
	if (e.locals.role !== "owner") throw new HttpError(403, "only the owner can do this");
}
async function body(e) {
	let d;
	try {
		d = await e.request.json();
	} catch {
		d = null;
	}
	if (!d || typeof d !== "object" || Array.isArray(d)) throw new HttpError(400, "body must be a JSON object");
	return d;
}
export { needOwner as a, HttpError as c, STATUSES as d, VERSION as f, newId as h, guardWrite as i, MIME as l, ff as m, body as n, route as o, VIDEO_EXT as p, bus as r, store as s, SHARE as t, SAFE as u };

//# sourceMappingURL=app.js.map