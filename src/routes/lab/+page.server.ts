import { error } from '@sveltejs/kit';
import { lab } from '#lib/client/channel.js';

export const load = ({ locals, url }) => {
	if (!lab || locals.role !== 'owner') error(404, 'Lab only');
	const from = url.searchParams.get('from') || '';
	// Only return to a local library, project or review. Never navigate to a supplied host.
	return { from: /^\/p\/[a-z0-9-]+(?:\/a\/[a-z0-9-]+(?:\/compare)?)?(?:\?[^#]*)?$/.test(from) ? from : '/' };
};
