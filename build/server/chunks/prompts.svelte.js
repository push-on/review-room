import "./server2.js";
// src/lib/client/settings-panel.ts
var ready;
var pending;
function settingsPanel() {
	if (ready) return ready;
	return pending ??= import("./Settings.js").then((module) => ready = module).finally(() => {
		pending = void 0;
	});
}
function prepareSettings() {
	if (!ready && !pending) Promise.resolve(settingsPanel()).catch(() => {});
}
// src/lib/client/prompts.svelte.ts
var prompts = { current: null };
function request(spec) {
	if (prompts.current) return Promise.resolve(null);
	return new Promise((resolve) => {
		prompts.current = {
			...spec,
			resolve
		};
	});
}
function answer(value) {
	const current = prompts.current;
	prompts.current = null;
	current?.resolve(value);
}
var confirmAction = async (title, message, submit, tone = "danger") => await request({
	type: "confirm",
	title,
	message,
	submit,
	tone
}) !== null;
var askText = (title, message, submit, initial = "", options) => request({
	type: "text",
	title,
	message,
	submit,
	initial,
	...options
});
export { prepareSettings as a, prompts as i, askText as n, settingsPanel as o, confirmAction as r, answer as t };

