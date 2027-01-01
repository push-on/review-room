import { r as json } from "../../../../chunks/exports.js";
import { A as requireProject, B as settings, H as HttpError, V as validate, W as newId, a as guardWrite, c as needOwner, f as store, g as job, j as saveSettings, k as protect, l as route, n as active, r as body, v as sidebarMeter } from "../../../../chunks/app.js";
// src/routes/api/storage/+server.ts
var previews = /* @__PURE__ */ new Map();
var policyKey = (s) => JSON.stringify({
	...s,
	purgeSince: 0
});
async function inspect(policy) {
	return job({
		type: "inventory",
		policy,
		active: active()
	});
}
var GET = route(async (e) => {
	needOwner(e);
	if (e.url.searchParams.has("settings")) return json(settings(store.root));
	if (e.url.searchParams.has("meter")) return json(await sidebarMeter.read(), { headers: { "cache-control": "no-store" } });
	return json(await inspect(), { headers: { "cache-control": "no-store" } });
});
var POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const d = await body(e);
	if (d.action === "trash-versions") return json(await job({
		type: "trash-versions",
		request: d
	}));
	if (d.action === "trash-version") return json({ trash_id: await job({
		type: "trash-version",
		target: d.target
	}) });
	if (d.action === "remove") return json(await job({
		type: "remove",
		request: d
	}));
	const current = settings(store.root);
	const options = d.options || {};
	if (typeof options !== "object" || Array.isArray(options)) throw new HttpError(400, "Invalid settings");
	const next = validate(current, options);
	if (d.action === "preview") {
		const report = await inspect(options);
		const token = newId() + newId();
		for (const [id, t] of previews) if (t.expires < Date.now() || previews.size >= 64) previews.delete(id);
		previews.set(token, {
			expires: Date.now() + 6e5,
			policy: policyKey(next),
			candidates: report.candidates,
			purge: report.trash.filter((t) => t.eligible).map((t) => t.id)
		});
		return json({
			token,
			report
		});
	}
	const preview = previews.get(String(d.token));
	if (d.action === "save" || d.action === "run") {
		const changed = [
			"days",
			"trashDays",
			"purge",
			"cleanup",
			"inactive"
		].some((k) => current[k] !== next[k]);
		if ((d.action === "run" || changed && (next.cleanup || next.purge)) && (!preview || preview.expires < Date.now() || preview.policy !== policyKey(next))) throw new HttpError(409, "Preview this cleanup policy before continuing");
		if (d.action === "save") {
			const saved = saveSettings(store, options);
			sidebarMeter.reset();
			return json(saved);
		}
		if (changed) throw new HttpError(409, "Save these settings first, then preview again.");
		previews.delete(String(d.token));
		return json(await job({
			type: "cleanup",
			active: active(),
			manual: {
				candidates: preview.candidates,
				purge: preview.purge
			}
		}));
	}
	if (d.action === "cache") return json({ freed: await job({ type: "cache" }) });
	if (d.action === "mode") {
		if (typeof d.pid !== "string" || typeof d.mode !== "string" || ![
			"copy",
			"link",
			""
		].includes(d.mode)) throw new HttpError(400, "Unknown import mode");
		store.edit(d.pid, (p) => {
			p.mode = d.mode;
		});
		return json({ ok: true });
	}
	if (d.action === "protect") {
		if (!d.target || typeof d.enabled !== "boolean") throw new HttpError(400, "Choose an item");
		protect(store, d.target, d.enabled);
		return json({ ok: true });
	}
	if (typeof d.action !== "string" || ![
		"trash",
		"restore",
		"purge"
	].includes(d.action) || !Array.isArray(d.items) || !d.items.length) throw new HttpError(400, "Select items first");
	if (d.action === "purge" && d.confirm !== "permanently-delete") throw new HttpError(400, "Confirm permanent deletion");
	if (d.action === "trash") for (const target of d.items) {
		requireProject(target);
		if (target.rev === void 0) throw new HttpError(400, "Select the current project revision");
	}
	const failures = [];
	let freed = 0, done = 0;
	for (const item of d.items) try {
		if (d.action === "trash") await job({
			type: "trash",
			target: item
		});
		else {
			const bytes = await job({
				type: d.action,
				id: item
			});
			if (d.action === "purge") freed += bytes;
		}
		done++;
	} catch (err) {
		failures.push(err.message);
	}
	return json({
		done,
		freed,
		failures
	});
});
export { GET, POST };

