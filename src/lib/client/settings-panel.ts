// Wait for focus or pointer intent before loading this optional panel.
// Cache only its module, never an open dialog, user data or stale form state.
type Panel = typeof import('#lib/components/app/Settings.svelte');
let ready: Panel | undefined;
let pending: Promise<Panel> | undefined;

export function settingsPanel() {
	if (ready) return ready;
	return pending ??= import('#lib/components/app/Settings.svelte')
		.then(module => ready = module)
		.finally(() => { pending = undefined; });
}

export function prepareSettings() {
	if (!ready && !pending) void Promise.resolve(settingsPanel()).catch(() => {
		// A click retries the import and presents any error in the dialog path.
	});
}
