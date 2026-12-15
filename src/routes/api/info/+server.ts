import { json } from '@sveltejs/kit';
import { VERSION, STATUSES, ff } from '#lib/server/core.js';
import { SHARE } from '#lib/server/app.js';

export const GET = ({ locals }) => json({
	app: 'review-room', version: VERSION, role: locals.role, share: SHARE, statuses: STATUSES, ffmpeg: !!ff().ffmpeg,
	updates: locals.role === 'owner' ? (globalThis as typeof globalThis & { __rrUpdate?: string }).__rrUpdate : undefined
});
