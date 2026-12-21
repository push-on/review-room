import { toast } from '#lib/client/notices.js';
import { api } from './util.js';

type State = { revision: number; keys: string[] };
type Change = { key: string; favorite: boolean };

// Keep optimistic clicks on top of the last confirmed list, including during
// the first import. Never replace another tab's entire list with a stale copy.
export function connectFavorites(library: string, initial: string[], render: (keys: string[]) => void) {
	const marker = 'rr:favorites:' + library;
	const pending: Change[] = [];
	let saved: State = { revision: -1, keys: initial };
	let legacy = initial;
	let closed = false;
	try {
		if (localStorage.getItem(marker) !== null) legacy = [];
	} catch {}
	function show() {
		if (closed) return;
		const keys = new Set(saved.keys);
		for (const change of pending) {
			if (change.favorite) keys.add(change.key);
			else keys.delete(change.key);
		}
		render([...keys]);
	}
	function accept(state: State) {
		if (state.revision <= saved.revision) return;
		saved = state;
		try {
			localStorage.setItem(marker, String(state.revision));
		} catch {}
	}
	let updating: Promise<void> | undefined;
	function refresh() {
		if (closed || updating) return;
		updating = (async () => {
			try {
				const data = legacy.length
					? await api<State>('POST', '/api/favorites', { import: legacy })
					: await api<State>('GET', '/api/favorites?state=1');
				legacy = [];
				accept(data);
				show();
			} catch {
				// Keep the browser's stars intact and retry on focus or reconnect.
				if (legacy.length && !closed) toast.error('Could not sync favourites. Your stars are still in this browser.');
			} finally {
				updating = undefined;
			}
		})();
	}
	async function changed(revision: number) {
		await updating;
		if (revision > saved.revision) refresh();
	}
	function storage(e: StorageEvent) {
		if (e.key === marker) void changed(Number(e.newValue));
	}
	refresh();
	window.addEventListener('focus', refresh);
	window.addEventListener('online', refresh);
	window.addEventListener('storage', storage);
	let queue = Promise.resolve();
	return {
		changed,
		toggle(key: string, favorite: boolean) {
			const change = { key, favorite };
			pending.push(change);
			show();
			queue = queue.then(async () => {
				await updating;
				try {
					if (legacy.length) throw new Error('Sync pending');
					accept(await api<State>('POST', '/api/favorites', change));
				} catch {
					if (!closed) toast.error('Could not save this favourite. Try again.');
				} finally {
					pending.shift();
					show();
				}
			});
		},
		dispose() {
			closed = true;
			window.removeEventListener('focus', refresh);
			window.removeEventListener('online', refresh);
			window.removeEventListener('storage', storage);
		}
	};
}
