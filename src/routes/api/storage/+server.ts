import { json } from '@sveltejs/kit';
import { active, body, guardWrite, needOwner, route, store } from '#lib/server/app.js';
import { job, sidebarMeter } from '#lib/server/jobs.js';
import { HttpError, newId } from '#lib/server/core.js';
import { protect, saveSettings, requireProject } from '#lib/server/retention.js';
import { settings, validate } from '#lib/server/space.js';
import type { Inventory, Target } from '#lib/types.js';

type Preview = { expires: number; policy: string; candidates: Target[]; purge: string[] };
const previews = new Map<string, Preview>();
const policyKey = (s: Inventory['policy']) => JSON.stringify({ ...s, purgeSince: 0 });
async function inspect(policy?: Record<string, unknown>) {
	return job<Inventory>({ type: 'inventory', policy, active: active() });
}

export const GET = route(async (e) => {
	needOwner(e);
	if (e.url.searchParams.has('settings')) return json(settings(store.root));
	if (e.url.searchParams.has('meter'))
		return json(await sidebarMeter.read(), { headers: { 'cache-control': 'no-store' } });
	return json(await inspect(), { headers: { 'cache-control': 'no-store' } });
});

export const POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const d = await body(e);
	if (d.action === 'trash-versions') return json(await job({ type: 'trash-versions', request: d }));
	if (d.action === 'trash-version') return json({ trash_id: await job({ type: 'trash-version', target: d.target }) });
	if (d.action === 'remove') return json(await job({ type: 'remove', request: d }));
	const current = settings(store.root);
	const options = (d.options || {}) as Record<string, unknown>;
	if (typeof options !== 'object' || Array.isArray(options)) throw new HttpError(400, 'Invalid settings');
	const next = validate(current, options);
	if (d.action === 'preview') {
		const report = await inspect(options);
		const token = newId() + newId();
		for (const [id, t] of previews) if (t.expires < Date.now() || previews.size >= 64) previews.delete(id);
		previews.set(token, {
			expires: Date.now() + 600000,
			policy: policyKey(next),
			candidates: report.candidates,
			purge: report.trash.filter((t) => t.eligible).map((t) => t.id)
		});
		return json({ token, report });
	}
	const preview = previews.get(String(d.token));
	if (d.action === 'save' || d.action === 'run') {
		const changed = (['days', 'trashDays', 'purge', 'cleanup', 'inactive'] as const).some(
			(k) => current[k] !== next[k]
		);
		if (
			(d.action === 'run' || (changed && (next.cleanup || next.purge))) &&
			(!preview || preview.expires < Date.now() || preview.policy !== policyKey(next))
		) {
			throw new HttpError(409, 'Preview this cleanup policy before continuing');
		}
		if (d.action === 'save') {
			const saved = saveSettings(store, options);
			sidebarMeter.reset();
			return json(saved);
		}
		if (changed) throw new HttpError(409, 'Save these settings first, then preview again.');
		previews.delete(String(d.token));
		return json(
			await job({
				type: 'cleanup',
				active: active(),
				manual: { candidates: preview!.candidates, purge: preview!.purge }
			})
		);
	}
	if (d.action === 'cache') return json({ freed: await job({ type: 'cache' }) });
	if (d.action === 'mode') {
		if (typeof d.pid !== 'string' || typeof d.mode !== 'string' || !['copy', 'link', ''].includes(d.mode))
			throw new HttpError(400, 'Unknown import mode');
		store.edit(d.pid, (p) => {
			p.mode = d.mode;
		});
		return json({ ok: true });
	}
	if (d.action === 'protect') {
		if (!d.target || typeof d.enabled !== 'boolean') throw new HttpError(400, 'Choose an item');
		protect(store, d.target as Target, d.enabled);
		return json({ ok: true });
	}
	if (
		typeof d.action !== 'string' ||
		!['trash', 'restore', 'purge'].includes(d.action) ||
		!Array.isArray(d.items) ||
		!d.items.length
	)
		throw new HttpError(400, 'Select items first');
	if (d.action === 'purge' && d.confirm !== 'permanently-delete')
		throw new HttpError(400, 'Confirm permanent deletion');
	if (d.action === 'trash') {
		for (const target of d.items) {
			requireProject(target);
			if (target.rev === undefined) throw new HttpError(400, 'Select the current project revision');
		}
	}
	const failures: string[] = [];
	let freed = 0,
		done = 0;
	for (const item of d.items) {
		try {
			if (d.action === 'trash') await job({ type: 'trash', target: item });
			else {
				const bytes = await job<number>({ type: d.action, id: item });
				if (d.action === 'purge') freed += bytes;
			}
			done++;
		} catch (err) {
			failures.push((err as Error).message);
		}
	}
	return json({ done, freed, failures });
});
