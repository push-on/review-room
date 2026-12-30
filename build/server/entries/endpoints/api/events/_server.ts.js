import { D as sharedProject, H as SAFE, M as holdReview, f as store, i as bus, o as libraryChange, u as sessions } from "../../../../chunks/app.js";
// src/routes/api/events/+server.ts
var streams = /* @__PURE__ */ new Map();
var MAX_STREAMS = 3;
var headers = {
	"content-type": "text/event-stream",
	"cache-control": "no-cache, no-transform",
	"x-accel-buffering": "no"
};
function enterReview(pid) {
	const release = holdReview(store.root, pid);
	sessions.set(pid, (sessions.get(pid) ?? 0) + 1);
	return () => {
		release();
		const count = (sessions.get(pid) ?? 1) - 1;
		if (count) sessions.set(pid, count);
		else sessions.delete(pid);
	};
}
var recent = /* @__PURE__ */ new Map();
function renewReview(pid) {
	const timer = recent.get(pid);
	if (timer) return timer.refresh();
	const leave = enterReview(pid);
	const expiry = setTimeout(() => {
		recent.delete(pid);
		leave();
	}, 75e3);
	recent.set(pid, expiry.unref());
}
/** Compact subscribers get changed records plus revision numbers. Preserve
* the original full-project event contract for existing integrations. */
var GET = ({ url, request, getClientAddress, locals }) => {
	const pid = url.searchParams.get("project"), aid = url.searchParams.get("asset");
	if (pid && !SAFE.test(pid)) return new Response("Invalid project", { status: 400 });
	const compact = aid !== null;
	const owner = locals.role === "owner";
	const snapshot = () => {
		const p = pid && store.snapshot(pid);
		if (!p) return null;
		return compact ? store.view(p, aid, owner) : owner ? p : sharedProject(p);
	};
	const client = getClientAddress();
	const count = streams.get(client) ?? 0;
	const project = snapshot();
	const token = (p) => pid ? String(p?.rev ?? "missing") : libraryChange.token;
	const encode = (ev, data, id) => `id: ${id}\nevent: ${ev}\ndata: ${JSON.stringify(data)}\n\n`;
	const last = request.headers.get("last-event-id");
	const current = token(project);
	const ownerLibrary = locals.role === "owner" && !aid;
	const starsEvent = (revision) => "event: favorites\ndata: " + revision + "\n\n";
	let welcome = encode("hello", pid ? { rev: project?.rev ?? null } : {}, current);
	if (ownerLibrary && libraryChange.favorites) welcome += starsEvent(libraryChange.favorites);
	if (last && last !== current && !compact) welcome += encode("change", pid ? project : { id: libraryChange.project }, current);
	if (count >= MAX_STREAMS) {
		if (pid && aid && project && !request.signal.aborted) renewReview(pid);
		return new Response("retry: 1800\n" + welcome, { headers });
	}
	let previous = project;
	const enc = new TextEncoder();
	let stop = () => {};
	const stream = new ReadableStream({
		start(ctrl) {
			let closed = false;
			const release = pid && aid && previous ? enterReview(pid) : null;
			streams.set(client, count + 1);
			const send = (payload) => {
				if (closed) return;
				try {
					ctrl.enqueue(enc.encode(payload));
				} catch {
					stop();
				}
			};
			const on = (id) => {
				if (!pid) {
					send(encode("change", { id }, libraryChange.token));
					return;
				}
				if (pid !== id) return;
				const p = snapshot();
				if (!compact || !previous || !p) send(encode("change", p, token(p)));
				else if (previous.rev !== p.rev) {
					const old = previous;
					const diff = (before, after) => {
						const last = new Map(before.map((x) => [x.id, x]));
						return {
							changed: after.filter((x) => {
								const prev = last.get(x.id);
								last.delete(x.id);
								return !prev || JSON.stringify(x) !== JSON.stringify(prev);
							}),
							removed: [...last.keys()]
						};
					};
					const patch = {
						base: old.rev,
						rev: p.rev,
						updated: p.updated,
						title: p.title,
						keep: !!p.keep,
						mode: p.mode,
						parent: p.parent || "",
						folders: p.folders || [],
						assets: diff(old.assets, p.assets),
						comments: diff(old.comments, p.comments),
						queue: JSON.stringify(p.queue) !== JSON.stringify(old.queue) ? p.queue : void 0
					};
					send(encode("patch", patch, token(p)));
				}
				previous = p;
			};
			bus.on("change", on);
			const stars = (revision) => send(starsEvent(revision));
			if (ownerLibrary) bus.on("favorites", stars);
			const hb = setInterval(() => send("event: ping\ndata: {}\n\n"), 2e4);
			stop = () => {
				if (closed) return;
				closed = true;
				bus.off("change", on);
				bus.off("favorites", stars);
				clearInterval(hb);
				release?.();
				const remaining = (streams.get(client) ?? 1) - 1;
				if (remaining) streams.set(client, remaining);
				else streams.delete(client);
			};
			request.signal.addEventListener("abort", () => {
				stop();
				try {
					ctrl.close();
				} catch {}
			}, { once: true });
			if (request.signal.aborted) {
				stop();
				return;
			}
			send(welcome);
		},
		cancel() {
			stop();
		}
	});
	return new Response(stream, { headers });
};
export { GET };

