import { t as error } from "../../../chunks/exports.js";
// src/routes/whats-new/+page.server.ts
var load = ({ locals, url }) => {
	if (locals.role !== "owner") error(404, "Page not found");
	const from = url.searchParams.get("from") || "";
	return { from: /^\/p\/[a-z0-9-]+(?:\/a\/[a-z0-9-]+(?:\/compare)?)?(?:\?[^#]*)?$/.test(from) ? from : "/" };
};
export { load };

