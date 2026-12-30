import { r as json } from "../../../../chunks/exports.js";
import { H as SAFE, V as HttpError, f as store, g as job, l as route, r as body, s as localWrite, z as settings } from "../../../../chunks/app.js";
import { i as verifySelection, n as describeSelection, r as pickLocal, t as createTickets } from "../../../../chunks/local-picker.js";
import { t as resolveDrop } from "../../../../chunks/drop-resolver.js";
// src/lib/server/local-import.js
/** @typedef {import('./core.js').Store} Store */
/** @typedef {Record<string,unknown>} Input */
/** @typedef {(payload:Record<string,unknown>, signal?:AbortSignal, progress?:(n:number)=>void)=>Promise<any>} Run */
/** @param {Input} data @param {string[]} fields */
function only(data, fields) {
	if (Object.keys(data).some((k) => k !== "action" && !fields.includes(k))) throw new HttpError(400, "Unexpected selection information.");
}
/** @param {unknown} value */
function id(value) {
	if (typeof value !== "string" || !SAFE.test(value)) throw new HttpError(400, "Choose a valid project or asset.");
	return value;
}
/** The server remembers what was selected. The page sees names, sizes and
* single-use tickets. No paths or file bytes pass through an import request.
* @param {Store} store @param {Run} run
* @param {typeof pickLocal} [pick] @param {typeof resolveDrop} [resolve] */
function localImports(store, run, pick = pickLocal, resolve = resolveDrop) {
	/** @type {ReturnType<typeof createTickets<ReturnType<typeof describeSelection>>>} */
	const tickets = createTickets();
	/** @type {Map<string,number | null>} */
	const progress = /* @__PURE__ */ new Map();
	/** @param {Input} data @param {AbortSignal} [signal] */
	return async (data, signal) => {
		if (data.action === "pick" || data.action === "drop") {
			only(data, data.action === "drop" ? ["pid", "files"] : ["pid"]);
			const project = data.pid === void 0 ? null : store.require(id(data.pid));
			const paths = data.action === "drop" ? await resolve(data.files) : await pick();
			if (!paths.length) return { cancelled: true };
			if (paths.some((file) => !file)) throw new HttpError(409, "Could not identify this drop. Choose the originals in the file picker.");
			const items = describeSelection(store.root, paths);
			return {
				ticket: tickets.issue(items),
				mode: project?.mode || settings(store.root).mode,
				files: items.map(({ name, kind, size }) => ({
					name,
					kind,
					size
				}))
			};
		}
		const ticket = data.ticket;
		if (typeof ticket !== "string") throw new HttpError(400, "Choose files first.");
		if (data.action === "progress") return { percent: progress.get(ticket) ?? null };
		if (data.action === "cancel") {
			tickets.take(ticket);
			return { cancelled: true };
		}
		if (data.action === "relink") {
			only(data, [
				"ticket",
				"pid",
				"asset",
				"v",
				"reference"
			]);
			if (typeof data.v !== "number" || !Number.isSafeInteger(data.v) || data.v < 1 || data.reference !== void 0 && typeof data.reference !== "boolean") throw new HttpError(400, "Choose a version and side.");
			const files = tickets.take(ticket);
			if (files.length !== 1) throw new HttpError(400, "Choose one matching original.");
			verifySelection(files);
			await run({
				type: "relink",
				pid: id(data.pid),
				aid: id(data.asset),
				v: data.v,
				file: files[0].file,
				reference: data.reference === true
			}, signal);
			return { ok: true };
		}
		if (data.action !== "open") throw new HttpError(400, "Unknown media action.");
		only(data, [
			"ticket",
			"pid",
			"project",
			"mode",
			"asset",
			"pair",
			"referenceFor",
			"folder"
		]);
		const { mode, pair } = data;
		if (mode !== "link" && mode !== "copy") throw new HttpError(400, "Choose a read-only link or a snapshot.");
		if (pair !== void 0 && typeof pair !== "boolean") throw new HttpError(400, "Invalid pair option.");
		const asset = data.asset === void 0 ? void 0 : id(data.asset);
		const folder = data.folder === void 0 ? void 0 : id(data.folder);
		const referenceFor = data.referenceFor === void 0 ? void 0 : id(data.referenceFor);
		if (referenceFor && (asset || pair)) throw new HttpError(400, "Choose a single reference.");
		if (data.pid !== void 0 && data.project !== void 0) throw new HttpError(400, "Choose one project.");
		const existing = data.pid !== void 0 ? store.require(id(data.pid)) : null;
		if (folder && (asset || referenceFor || !existing?.folders?.some((f) => f.id === folder))) throw new HttpError(400, "Choose an existing folder in this project.");
		if (!existing && (asset || referenceFor || typeof data.project !== "string" || !data.project.trim())) throw new HttpError(400, "Choose a project.");
		const files = tickets.take(ticket);
		if (pair && (files.length !== 2 || files.some((item) => !/\.png$/i.test(item.name)))) throw new HttpError(400, "Select two matching PNG files.");
		if (!pair && (asset || referenceFor) && files.length !== 1) throw new HttpError(400, "Choose a single file for this review.");
		verifySelection(files);
		const pid = existing?.id ?? store.create(String(data.project)).id;
		const total = files.reduce((sum, f) => sum + f.size, 0);
		const results = [];
		let done = 0;
		progress.set(ticket, mode === "link" ? 0 : null);
		try {
			for (const file of pair ? [files[0]] : files) {
				try {
					const result = await run({
						type: "import",
						pid,
						file: file.file,
						name: file.name,
						options: {
							mode,
							asset,
							...folder ? { folder } : {},
							referenceFor,
							reference: pair ? files[1].file : void 0
						}
					}, signal, (n) => progress.set(ticket, Math.min(99, Math.floor((done + n) * 100 / total))));
					results.push({
						asset: result.asset,
						v: result.v
					});
				} catch (error) {
					if (files.length === 1 || pair || signal?.aborted) throw error;
					results.push({
						name: file.name,
						error: error instanceof HttpError ? error.message : "Could not import this file."
					});
				}
				done += file.size;
				progress.set(ticket, Math.min(99, Math.floor(done * 100 / total)));
			}
			return {
				pid,
				results
			};
		} finally {
			progress.delete(ticket);
		}
	};
}
// src/routes/api/local-media/+server.ts
var receive = localImports(store, job);
var POST = route(async (e) => {
	localWrite(e);
	return json(await receive(await body(e), e.request.signal), { headers: { "cache-control": "no-store" } });
});
export { POST };

