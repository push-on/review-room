import { json } from '@sveltejs/kit';
import { PROJECTS_ONLY } from '#lib/server/retention.js';
import { HttpError } from '#lib/server/core.js';
import { store, route, guardWrite, needOwner, body } from '#lib/server/app.js';

// {title} (owner) and/or {status, v}
export const PATCH = route(async (e) => {
	guardWrite(e);
	const d = await body(e);
	if ('cover' in d) {
		needOwner(e);
		if (Object.keys(d).some(k => !['cover','rev'].includes(k)) || !Number.isSafeInteger(d.rev))
			throw new HttpError(400, 'Choose only a cover and the current revision');
		return json(store.setCover(e.params.pid!, e.params.aid!, d.cover as number | null, Number(d.rev)));
	}
	if ('title' in d) {
		needOwner(e);
		store.renameAsset(e.params.pid!, e.params.aid!, String(d.title || ''));
	}
	if ('status' in d)
		store.setStatus(
			e.params.pid!,
			e.params.aid!,
			String(d.status ?? ''),
			d.v,
			'expected' in d ? String(d.expected) : undefined
		);
	if (e.url.searchParams.has('compact')) return json({ ok: true });
	return json(store.require(e.params.pid!));
});

// Older clients may still send an asset or version removal.
export const DELETE = route((e) => {
	needOwner(e);
	guardWrite(e);
	throw new HttpError(403, PROJECTS_ONLY);
});
