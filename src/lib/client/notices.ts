import { writable } from 'svelte/store';

type Kind = 'success' | 'info' | 'error';
type Options = {
	id?: string | number;
	duration?: number;
	description?: string;
	action?: { label: string; onClick: () => void };
	onDismiss?: () => void;
	onAutoClose?: () => void;
};
type Notice = Options & { id: string | number; kind: Kind; message: string };

// The top bar and polite live region are independent of playback and panel visibility.
// A routine confirmation must never displace a pending Undo or hide a failure.
const visible = writable<Notice | null>(null);
export const notice = { subscribe: visible.subscribe };
const pending = new Map<Notice['id'], Notice>();
const timers = new Map<Notice, ReturnType<typeof setTimeout>>();
let sequence = 0;

function refresh() {
	let next: Notice | null = null;
	for (const item of pending.values()) {
		if (!next || item.action || (item.kind === 'error' && !next.action)) next = item;
	}
	visible.set(next);
}

function remove(item: Notice, reason: 'expired' | 'dismissed' | 'used') {
	if (pending.get(item.id) !== item) return;
	clearTimeout(timers.get(item));
	timers.delete(item);
	pending.delete(item.id);
	refresh();
	if (reason === 'expired') item.onAutoClose?.();
	else if (reason === 'dismissed') item.onDismiss?.();
	else item.action?.onClick();
}

export function useNotice(item: Notice) {
	remove(item, 'used');
}

// Keep a hint or an action available while the user is reading it.
export function holdNotice(item: Notice, hold: boolean) {
	if (pending.get(item.id) !== item) return;
	clearTimeout(timers.get(item));
	if (hold) timers.delete(item);
	else {
		const duration = item.duration ?? (item.kind === 'error' || item.action ? 6500 : 2200);
		timers.set(item, setTimeout(() => remove(item, 'expired'), duration));
	}
}

function dismiss(id: Notice['id']) {
	const item = pending.get(id);
	if (item) remove(item, 'dismissed');
}

function send(kind: Kind, message: string, options: Options = {}) {
	const id = options.id ?? ++sequence;
	const item = { ...options, kind, message, id };
	// Coalesce bursts of confirmations and shortcut repeats. Actions expire independently.
	for (const entry of pending.values()) {
		if (entry.id === id || (!entry.action && entry.kind !== 'error')) dismiss(entry.id);
	}
	pending.set(id, item);
	holdNotice(item, false);
	refresh();
	return id;
}

export const toast = Object.assign(
	(message: string, options?: Options) => send('success', message, options),
	{
		success: (message: string, options?: Options) => send('success', message, options),
		info: (message: string, options?: Options) => send('info', message, options),
		error: (message: string, options?: Options) => send('error', message, options),
		dismiss
	}
);
