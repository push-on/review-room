import { r as json } from "../../../../chunks/exports.js";
import { H as SAFE, V as HttpError, f as store, g as job, l as route, r as body, s as localWrite } from "../../../../chunks/app.js";
import { r as pickLocal, t as createTickets } from "../../../../chunks/local-picker.js";
// src/routes/api/originals/+server.ts
var plans = createTickets();
var POST = route(async (e) => {
	localWrite(e);
	const data = await body(e);
	const { pid, action, rev } = data;
	if (typeof pid !== "string" || !SAFE.test(pid) || Object.keys(data).some((key) => ![
		"pid",
		"action",
		"rev",
		"ticket",
		"confirm"
	].includes(key))) throw new HttpError(400, "Choose a project.");
	const project = store.require(pid);
	if (typeof rev !== "number" || rev !== project.rev) throw new HttpError(409, "Project changed. Refresh storage and try again.");
	if (action === "find") {
		const [folder] = await pickLocal(true);
		if (!folder) return json({ cancelled: true });
		const plan = await job({
			type: "find-originals",
			pid,
			folder
		}, e.request.signal);
		if (plan.rev !== rev) throw new HttpError(409, "Project changed during the scan. Refresh and try again.");
		return json({
			ticket: plan.matches.length ? plans.issue(plan) : void 0,
			matches: plan.matches.map(({ title, n, originals }) => ({
				title,
				n,
				bytes: originals.render.size + (originals.reference?.size || 0)
			}))
		}, { headers: { "cache-control": "no-store" } });
	}
	if (action === "link") {
		const plan = plans.take(data.ticket);
		if (plan.pid !== pid || plan.rev !== rev) throw new HttpError(409, "Scan this project again.");
		return json(await job({
			type: "link-originals",
			plan
		}));
	}
	if (action === "restore") return json(await job({
		type: "use-snapshots",
		pid,
		rev
	}));
	if (action === "release" && data.confirm === "release-verified-copies") return json(await job({
		type: "release-copies",
		pid,
		rev
	}));
	throw new HttpError(400, "Confirm storage changes for the whole project.");
});
export { POST };

