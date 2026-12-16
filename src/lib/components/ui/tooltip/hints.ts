import { Tooltip } from 'bits-ui';
import { getContext, setContext } from 'svelte';

type Hint = { text: string; key: string };
const context = Symbol('control hints');
export function provideHints() {
	return setContext(context, Tooltip.createTether<Hint>());
}
export function getHints() {
	return getContext<Tooltip.Tether<Hint> | undefined>(context);
}

/** Keep shortcuts separate from the instruction, including existing titles. */
export function controlHint(title?: string | null, label?: string | null, keys?: string | null): Hint {
	const text = (title || label || '').trim();
	const parts = /^(.*?) (?:\(((?:(?:Ctrl|Shift|Alt) )*(?:Esc|Space|[A-Z0-9+−-]))\)|· (Esc|\?|Ctrl \/ ⌘ B))$/.exec(text);
	if (parts) return { text: parts[1], key: parts[2] || parts[3] };
	const key = keys?.split(' ')[0].replace('Control+', 'Ctrl ').replaceAll('+', ' ') || '';
	return { text, key };
}
