import { store, bus, sessions, libraryChange } from '#lib/server/app.js';
import { holdReview } from '#lib/server/reviews.js';
import { SAFE, sharedProject } from '#lib/server/core.js';
import type { Project } from '#lib/types.js';

// Leave room for navigation, edits and media in the browser's HTTP/1 connection pool.
const streams = new Map<string, number>();
const MAX_STREAMS = 3;
const headers = {
	'content-type': 'text/event-stream',
	'cache-control': 'no-cache, no-transform',
	'x-accel-buffering': 'no'
};

function enterReview(pid: string) {
	const release = holdReview(store.root, pid);
	sessions.set(pid, (sessions.get(pid) ?? 0) + 1);
	return () => {
		release();
		const count = (sessions.get(pid) ?? 1) - 1;
		if (count) sessions.set(pid, count);
		else sessions.delete(pid);
	};
}

// Overflow tabs reconnect periodically. Keep a single lease per project through
// those gaps, including when background timers are throttled, without disk churn.
const recent = new Map<string, NodeJS.Timeout>();
function renewReview(pid: string) {
	const timer = recent.get(pid);
	if (timer) return timer.refresh();
	const leave = enterReview(pid);
	const expiry = setTimeout(() => {
		recent.delete(pid);
		leave();
	}, 75000);
	recent.set(pid, expiry.unref());
}

/** Compact subscribers get changed records plus revision numbers. Preserve
 * the original full-project event contract for existing integrations. */
export const GET = ({ url, request, getClientAddress, locals }) => {
	const pid = url.searchParams.get('project'),
		aid = url.searchParams.get('asset');
	if (pid && !SAFE.test(pid)) return new Response('Invalid project', { status: 400 });
	const compact = aid !== null;
	const owner = locals.role === 'owner';
	const snapshot = (): Project | null => {
		const p = pid && store.snapshot(pid);
		if (!p) return null;
		return compact ? store.view(p, aid, owner) : owner ? p : sharedProject(p);
	};
	const client = getClientAddress();
	const count = streams.get(client) ?? 0;
	const project = snapshot();
	const token = (p: Project | null) => (pid ? String(p?.rev ?? 'missing') : libraryChange.token);
	const encode = (ev: string, data: unknown, id: string) =>
		`id: ${id}\nevent: ${ev}\ndata: ${JSON.stringify(data)}\n\n`;
	const last = request.headers.get('last-event-id');
	const current = token(project);
	const ownerLibrary = locals.role === 'owner' && !aid;
	const starsEvent = (revision: number) => 'event: favorites\ndata: ' + revision + '\n\n';
	let welcome = encode('hello', pid ? { rev: project?.rev ?? null } : {}, current);
	if (ownerLibrary && libraryChange.favorites) welcome += starsEvent(libraryChange.favorites);
	if (last && last !== current && !compact) {
		welcome += encode('change', pid ? project : { id: libraryChange.project }, current);
	}
	if (count >= MAX_STREAMS) {
		if (pid && aid && project && !request.signal.aborted) renewReview(pid);
		// Normal EventSource reconnection takes care of retrying. Compact clients
		// already compare the hello revision with their local copy and fetch any gap.
		return new Response('retry: 1800\n' + welcome, { headers });
	}
	let previous = project;
	const enc = new TextEncoder();
	let stop = () => {};
	const stream = new ReadableStream({
		start(ctrl) {
			let closed = false;
			const release = pid && aid && previous ? enterReview(pid) : null;
			streams.set(client, count + 1);
			const send = (payload: string) => {
				if (closed) return;
				try {
					ctrl.enqueue(enc.encode(payload));
				} catch {
					stop();
				}
			};
			const on = (id: string) => {
				if (!pid) {
					send(encode('change', { id }, libraryChange.token));
					return;
				}
				if (pid !== id) return;
				const p = snapshot();
				if (!compact || !previous || !p) send(encode('change', p, token(p)));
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
					const patch = {
						base: old.rev,
						rev: p.rev,
						updated: p.updated,
						title: p.title,
						keep: !!p.keep,
						mode: p.mode,
						parent: p.parent || '',
						folders: p.folders || [],
						assets: diff(old.assets, p.assets),
						comments: diff(old.comments, p.comments),
						queue: JSON.stringify(p.queue) !== JSON.stringify(old.queue) ? p.queue : undefined
					};
					send(encode('patch', patch, token(p)));
				}
				previous = p;
			};
			bus.on('change', on);
			const stars = (revision: number) => send(starsEvent(revision));
			if (ownerLibrary) bus.on('favorites', stars);
			const hb = setInterval(() => send('event: ping\ndata: {}\n\n'), 20000);
			stop = () => {
				if (closed) return;
				closed = true;
				bus.off('change', on);
				bus.off('favorites', stars);
				clearInterval(hb);
				release?.();
				const remaining = (streams.get(client) ?? 1) - 1;
				if (remaining) streams.set(client, remaining);
				else streams.delete(client);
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
			send(welcome);
		},
		cancel() {
			stop();
		}
	});
	return new Response(stream, { headers });
};
