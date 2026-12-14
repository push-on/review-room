import { rates } from '#lib/speed.js';
import { STATUS } from './util.js';
import { kinds } from '#lib/types.js';

export const panelOptions = [
	['pinned', 'Pinned'],
	['auto', 'Auto-hide'],
	['hidden', 'Hidden']
] as const;
export const speedOptions = rates.map((n) => [n, n + '×'] as const);
export const modeOptions = [
	['copy', 'Managed copy'],
	['link', 'Link in place']
] as const;
export const statusOptions = Object.entries(STATUS);
export const kindOptions = [['', 'All media'], ...Object.entries(kinds)] as [string, string][];
export const percent = (n: number) => Math.round(n * 100) + '%';
export const volumeLabel = (n: number) => Math.round(n) + '%';
