import { E as SAFE, _ as holdReview, c as sessions, i as bus, u as store } from "../../../../chunks/app.js";
// src/routes/api/events/+server.ts
/** Compact subscribers get changed records plus revision numbers. Preserve
* the original full-project event contract for existing integrations. */
var GET = ({ url, request }) => {
	const pid = url.searchParams.get("project"), aid = url.searchParams.get("asset");
	if (pid && !SAFE.test(pid)) return new Response("Invalid project", { status: 400 });
	const compact = aid !== null;
	const snapshot = () => {
		const p = pid && store.snapshot(pid);
		return p && compact ? store.view(p, aid) : p || null;
	};
	let previous = snapshot();
	const enc = new TextEncoder();
	let stop = () => {};
	const stream = new ReadableStream({
		start(ctrl) {
			let closed = false;
			const release = pid && aid && previous ? holdReview(store.root, pid) : null;
			if (pid && aid) sessions.set(pid, (sessions.get(pid) || 0) + 1);
			const send = (ev, data) => {
				if (closed) return;
				try {
					ctrl.enqueue(enc.encode(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`));
				} catch {
					stop();
				}
			};
			const on = (id) => {
				if (!pid) {
					send("change", { id });
					return;
				}
				if (pid !== id) return;
				const p = snapshot();
				if (!compact || !previous || !p) send("change", p);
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
					send("patch", {
						base: old.rev,
						rev: p.rev,
						updated: p.updated,
						title: p.title,
						keep: !!p.keep,
						mode: p.mode,
						assets: diff(old.assets, p.assets),
						comments: diff(old.comments, p.comments),
						queue: JSON.stringify(p.queue) !== JSON.stringify(old.queue) ? p.queue : void 0
					});
				}
				previous = p;
			};
			bus.on("change", on);
			const hb = setInterval(() => send("ping", {}), 2e4);
			stop = () => {
				if (closed) return;
				closed = true;
				bus.off("change", on);
				clearInterval(hb);
				release?.();
				if (pid && aid) {
					const count = (sessions.get(pid) || 1) - 1;
					if (count) sessions.set(pid, count);
					else sessions.delete(pid);
				}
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
			send("hello", pid ? { rev: previous?.rev ?? null } : {});
		},
		cancel() {
			stop();
		}
	});
	return new Response(stream, { headers: {
		"content-type": "text/event-stream",
		"cache-control": "no-cache, no-transform",
		"x-accel-buffering": "no"
	} });
};
export { GET };

