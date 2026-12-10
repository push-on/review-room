import { store, bus } from '#lib/server/app.js';

// Server-sent events. ?project=<id>: sends the whole project on every change (from the app, the CLI or the MCP server).
// Without it: sends {id} for any project change (the home page refreshes its list).
export const GET = ({ url, request }) => {
	const pid = url.searchParams.get('project');
	const enc = new TextEncoder();
	let stop = () => {};
	const stream = new ReadableStream({
		start(ctrl) {
			const send = (ev: string, data: unknown) => {
				try {
					ctrl.enqueue(enc.encode(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`));
				} catch {
					stop();
				}
			};
			const on = (id: string) => {
				if (pid && id !== pid) return;
				try {
					send('change', pid ? store.load(id) : { id });
				} catch {}
			};
			bus.on('change', on);
			const hb = setInterval(() => send('ping', {}), 20000);
			stop = () => {
				bus.off('change', on);
				clearInterval(hb);
			};
			request.signal.addEventListener('abort', () => {
				stop();
				try {
					ctrl.close();
				} catch {}
			});
			send('hello', pid ? { rev: store.load(pid)?.rev ?? null } : {});
		},
		cancel() {
			stop();
		}
	});
	return new Response(stream, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-cache, no-transform', 'x-accel-buffering': 'no' } });
};
