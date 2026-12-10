import { r as bus, s as store } from "../../../../chunks/app.js";
// src/routes/api/events/+server.ts
var GET = ({ url, request }) => {
	const pid = url.searchParams.get("project");
	const enc = new TextEncoder();
	let stop = () => {};
	const stream = new ReadableStream({
		start(ctrl) {
			const send = (ev, data) => {
				try {
					ctrl.enqueue(enc.encode(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`));
				} catch {
					stop();
				}
			};
			const on = (id) => {
				if (pid && id !== pid) return;
				try {
					send("change", pid ? store.load(id) : { id });
				} catch {}
			};
			bus.on("change", on);
			const hb = setInterval(() => send("ping", {}), 2e4);
			stop = () => {
				bus.off("change", on);
				clearInterval(hb);
			};
			request.signal.addEventListener("abort", () => {
				stop();
				try {
					ctrl.close();
				} catch {}
			});
			send("hello", pid ? { rev: store.load(pid)?.rev ?? null } : {});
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

//# sourceMappingURL=_server.ts.js.map