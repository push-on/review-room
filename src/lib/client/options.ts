import { rates } from '#lib/speed.js';
import { STATUS } from './util.js';
import { kinds } from '#lib/types.js';
import type { Panel } from './state.svelte.js';

export const panelOptions = (panel: Panel) => [
	['pinned', 'Pinned'],
	['auto', panel === 'filmstrip' ? 'On click' : 'Auto-hide'],
	['hidden', 'Hidden']
] as const;
export const speedOptions = rates.map((n) => [n, n + '×'] as const);
export const modeOptions = [
	['link', 'Link in place'],
	['copy', 'Save a snapshot']
] as const;
export const statusOptions = Object.entries(STATUS);
export const kindOptions = [['', 'All media'], ...Object.entries(kinds)] as [string, string][];
export const percent = (n: number) => Math.round(n * 100) + '%';
export const volumeLabel = (n: number) => Math.round(n) + '%';
