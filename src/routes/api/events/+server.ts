import { store, bus, sessions } from '#lib/server/app.js';
import { holdReview } from '#lib/server/reviews.js';
import { SAFE } from '#lib/server/core.js';
import type { Project } from '#lib/types.js';

/** Compact subscribers get changed records plus revision numbers. Preserve
 * the original full-project event contract for existing integrations. */
export const GET = ({ url, request }) => {
	const pid = url.searchParams.get('project'),
		aid = url.searchParams.get('asset');
	if (pid && !SAFE.test(pid)) return new Response('Invalid project', { status: 400 });
	const compact = aid !== null;
	const snapshot = (): Project | null => {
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
			const send = (ev: string, data: unknown) => {
				if (closed) return;
				try {
					ctrl.enqueue(enc.encode(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`));
				} catch {
					stop();
				}
			};
			const on = (id: string) => {
				if (!pid) {
					send('change', { id });
					return;
				}
				if (pid !== id) return;
				const p = snapshot();
				if (!compact || !previous || !p) send('change', p);
				else if (previous.rev !== p.rev) {
					const old = previous;
					const diff = <T extends { id: string }>(before: T[], after: T[]) => {
						const last = new Map(before.map((x) => [x.id, x]));
						const changed = after.filter((x) => {
							const prev = last.get(x.id);
							last.delete(x.id);
							return !prev || JSON.stringify(x) !== JSON.stringify(prev);
						});
						return { changed, removed: [...last.keys()] };
					};
					send('patch', {
						base: old.rev,
						rev: p.rev,
						updated: p.updated,
						title: p.title,
						keep: !!p.keep,
						mode: p.mode,
						assets: diff(old.assets, p.assets),
						comments: diff(old.comments, p.comments),
						queue: JSON.stringify(p.queue) !== JSON.stringify(old.queue) ? p.queue : undefined
					});
				}
				previous = p;
			};
			bus.on('change', on);
			const hb = setInterval(() => send('ping', {}), 20000);
			stop = () => {
				if (closed) return;
				closed = true;
				bus.off('change', on);
				clearInterval(hb);
				release?.();
				if (pid && aid) {
					const count = (sessions.get(pid) || 1) - 1;
					if (count) sessions.set(pid, count);
					else sessions.delete(pid);
				}
			};
			request.signal.addEventListener(
				'abort',
				() => {
					stop();
					try {
						ctrl.close();
					} catch {}
				},
				{ once: true }
			);
			if (request.signal.aborted) {
				stop();
				return;
			}
			send('hello', pid ? { rev: previous?.rev ?? null } : {});
		},
		cancel() {
			stop();
		}
	});
	return new Response(stream, {
		headers: {
			'content-type': 'text/event-stream',
			'cache-control': 'no-cache, no-transform',
			'x-accel-buffering': 'no'
		}
	});
};
