import { r as json } from "../../../../chunks/exports.js";
import { V as HttpError, a as guardWrite, c as needOwner, f as store, h as updateFavorites, l as route, m as listFavorites, p as favoriteState, r as body } from "../../../../chunks/app.js";
// src/routes/api/favorites/+server.ts
var options = { headers: { "cache-control": "private, no-store" } };
var GET = route((e) => {
	needOwner(e);
	const q = e.url.searchParams;
	if (q.get("state") === "1") return json(favoriteState(store), options);
	return json(listFavorites(store, {
		kind: q.get("kind") ?? void 0,
		project: q.get("project") ?? void 0,
		query: q.get("query") ?? void 0,
		limit: q.has("limit") ? Number(q.get("limit")) : void 0,
		offset: q.has("offset") ? Number(q.get("offset")) : void 0
	}), options);
});
var POST = route(async (e) => {
	needOwner(e);
	guardWrite(e);
	const d = await body(e);
	if (Array.isArray(d.import) && !("key" in d) && !("favorite" in d)) return json(updateFavorites(store, { import: d.import }), options);
	if (typeof d.key === "string" && typeof d.favorite === "boolean" && !("import" in d)) return json(updateFavorites(store, {
		key: d.key,
		favorite: d.favorite
	}), options);
	throw new HttpError(400, "Expected a key and boolean favorite or an array of stars to import");
});
export { GET, POST };

