import { invalidateAll } from '$app/navigation';
import { toast } from 'svelte-sonner';
import type { Project, RemovalResult, Target } from '#lib/types.js';
import { app, settings } from './state.svelte.js';
import { api, bytes, errorText } from './util.js';
import { confirmAction } from './prompts.svelte.js';

export type LibraryCard = {
	favorite: string;
	target: Target;
	label: string;
	rev: number;
	versions: number;
	notes: number;
	locked: boolean;
};

const amount = (n: number, noun: string) => n + ' ' + noun + (n === 1 ? '' : 's');
async function send<T>(action: string, params: { permanent?: boolean; items: unknown[]; [key: string]: unknown }) {
	const label = action === 'restore' ? 'Restoring from Trash' : params.permanent ? 'Deleting permanently' : 'Moving to Trash';
	app.libraryTasks.push({ label });
	const task = app.libraryTasks.at(-1);
	try {
		return await api<T>('POST', '/api/storage', { action, ...params });
	} finally {
		app.libraryTasks = app.libraryTasks.filter((entry) => entry !== task);
	}
}

async function refresh() {
	app.generation++;
	await invalidateAll();
}

async function undo(ids: string[]) {
	try {
		const result = await send<{ done: number; failures: string[] }>('restore', { items: ids });
		if (result.done) toast.success(result.done + ' restored');
		if (result.failures.length) toast.error(result.failures[0]);
		await refresh();
	} catch (error) {
		toast.error(errorText(error));
	}
}

/** Keep the exact targets shown at confirmation, even if a live update arrives. */
export async function removeCards(project: Project | undefined, cards: LibraryCard[], permanent: boolean) {
	const scope = project ? 'asset' : 'project';
	const items = cards.map((c) => ({ ...c.target, rev: c.rev }));
	if (!items.length || cards.some((c) => c.locked)) return [];
	const ids = new Set(items.map((item) => item.aid));
	const referenced = project?.assets.some((a) =>
		!ids.has(a.id) && a.references?.some((ref) => ids.has(ref.asset))
	);
	if (permanent || !project || referenced) {
		const count = amount(items.length, scope);
		const names = cards.slice(0, 2).map((card) => '“' +
			(card.label.length > 46 ? card.label.slice(0, 45) + '…' : card.label) + '”');
		const titles = names.join(', ') + (cards.length > 2 ? ' and ' + (cards.length - 2) + ' more' : '');
		const versions = amount(cards.reduce((n, c) => n + c.versions, 0), 'version');
		const notes = amount(cards.reduce((n, c) => n + c.notes, 0), 'note');
		const warning = referenced ? ' Other reviews will lose access to a selected reference.' : '';
		const message = titles + '. ' + versions + ', ' + notes + ' and their replies ' +
			(permanent ? 'will be deleted. This cannot be undone.' : 'will move to Trash.') +
			warning + ' Linked originals stay on disk.';
		const yes = await confirmAction(
			permanent ? 'Delete ' + count + ' permanently?' : 'Move ' + count + ' to Trash?',
			message, permanent ? 'Delete permanently' : 'Move to Trash'
		);
		if (!yes) return [];
	}

	try {
		const result = await send<RemovalResult>('remove', {
			items, scope, permanent, confirm: permanent ? 'permanently-delete' : undefined
		});
		if (result.trash.length) {
			toast.success(amount(result.trash.length, scope) + ' moved to Trash', {
				duration: 9000,
				action: { label: 'Undo', onClick: () => void undo(result.trash) }
			});
		}
		const deleted = result.removed.length - result.pending;
		if (permanent && deleted)
			toast.success(amount(deleted, scope) + ' deleted permanently · ' + bytes(result.freed) + ' freed');
		if (result.pending)
			toast.error(result.pending + ' could not be fully deleted. Check Trash to retry.', {
				action: { label: 'Trash', onClick: () => settings('trash') }
			});
		const skipped = items.length - result.removed.length;
		if (skipped) {
			const moved = new Set(result.removed);
			const failure = result.failures.find((f) => !moved.has(f.key));
			toast.error(skipped + ' skipped', { description: failure?.message });
		}
		return result.removed;
	} catch (error) {
		toast.error(errorText(error));
		return [];
	} finally {
		await refresh().catch(() => toast.error('Refresh the library to see the latest changes.'));
	}
}
