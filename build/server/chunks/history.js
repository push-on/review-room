// src/lib/marks.js
/** @typedef {import('./types.js').Shape} Shape */
/** @typedef {import('./types.js').Point} Point */
var TOOLS = [
	"pen",
	"highlight",
	"arrow",
	"line",
	"rect",
	"ellipse",
	"polygon",
	"text"
];
/** @typedef {import('./types.js').MarkStyle} MarkStyle */
/** @param {string | undefined} tool
* @returns {{id:'brush'|'line'|'text', title:string, choices:MarkStyle[]} | undefined} */
function styleMenu(tool) {
	switch (tool) {
		case "pen":
		case "highlight": return {
			id: "brush",
			title: "Brush tip",
			choices: [
				"round",
				"flat",
				"dotted"
			]
		};
		case "text": return {
			id: "text",
			title: "Text style",
			choices: [
				"outline",
				"label",
				"plain"
			]
		};
		case "arrow":
		case "line":
		case "rect":
		case "ellipse":
		case "polygon": return {
			id: "line",
			title: "Line style",
			choices: [
				"solid",
				"dashed",
				"dotted"
			]
		};
	}
}
/** Keep default and legacy marks byte-compatible. A style can only apply to its own tools.
* @param {string} tool @param {unknown} appearance @returns {{ appearance?: MarkStyle }} */
function markStyle(tool, appearance) {
	const menu = styleMenu(tool);
	const choice = menu?.choices.find((item) => item === appearance);
	return choice && choice !== menu?.choices[0] ? { appearance: choice } : {};
}
/** @param {Point[]} pts */
function bounds(pts) {
	let left = 1e400, top = 1e400, right = -1e400, bottom = -1e400;
	for (const [x, y] of pts) {
		left = Math.min(x, left);
		right = Math.max(x, right);
		top = Math.min(y, top);
		bottom = Math.max(y, bottom);
	}
	return {
		left,
		top,
		right,
		bottom,
		cx: (left + right) / 2,
		cy: (top + bottom) / 2
	};
}
/** @param {CanvasRenderingContext2D} ctx @param {Shape[]} items @param {number} W @param {number} H */
function drawShapes(ctx, items, W, H) {
	for (const s of items) {
		if (!s.pts?.length) continue;
		ctx.save();
		const P = s.pts.map(([x, y]) => [x * W, y * H]), A = P[0], B = P.at(-1) || A;
		const base = Math.max(.001, W / 1e3), width = Math.max(1, base * 2.4 * (s.w || 2));
		if (s.angle) {
			const { cx, cy } = bounds(s.pts);
			ctx.translate(cx * W, cy * H);
			ctx.rotate(s.angle * Math.PI / 180);
			ctx.translate(-cx * W, -cy * H);
		}
		ctx.globalAlpha = s.opacity ?? 1;
		ctx.lineWidth = width;
		ctx.lineJoin = ctx.lineCap = "round";
		ctx.fillStyle = ctx.strokeStyle = s.c;
		if (s.tool === "text") {
			const size = Math.max(1, (s.font || 28) * base);
			ctx.font = `600 ${size}px Arial, sans-serif`;
			ctx.textBaseline = "top";
			ctx.lineWidth = Math.max(1, base * 2);
			ctx.strokeStyle = "rgba(0,0,0,.7)";
			const text = s.text || "";
			const max = Math.max(1, Math.abs(B[0] - A[0]));
			const lines = text.split("\n");
			if (s.appearance === "label") {
				const pad = size * .22;
				ctx.fillStyle = "rgba(10,12,17,.88)";
				ctx.fillRect(A[0] - pad, A[1] - pad, max + pad * 2, lines.length * size * 1.2 + pad * 2);
				ctx.fillStyle = s.c;
			}
			lines.forEach((line, i) => {
				if (s.appearance !== "label" && s.appearance !== "plain") ctx.strokeText(line, A[0], A[1] + i * size * 1.2, max);
				ctx.fillText(line, A[0], A[1] + i * size * 1.2, max);
			});
			ctx.restore();
			continue;
		}
		if (s.tool === "highlight") {
			ctx.lineWidth = width * 4;
			ctx.globalAlpha *= .38;
		}
		if (s.appearance === "flat") ctx.lineCap = "butt";
		if (s.appearance === "dashed") ctx.setLineDash([width * 4, width * 2.5]);
		if (s.appearance === "dotted") ctx.setLineDash([.01, ctx.lineWidth * 2.4]);
		ctx.beginPath();
		if (s.tool === "rect") ctx.rect(A[0], A[1], B[0] - A[0], B[1] - A[1]);
		else if (s.tool === "ellipse") ctx.ellipse((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.abs(B[0] - A[0]) / 2, Math.abs(B[1] - A[1]) / 2, 0, 0, Math.PI * 2);
		else {
			ctx.moveTo(A[0], A[1]);
			let traveled = 0;
			for (let i = 1; i < P.length; i++) {
				const p = P[i], q = P[i + 1];
				if (s.tool === "pen" && s.pressure?.length) {
					ctx.beginPath();
					ctx.moveTo(P[i - 1][0], P[i - 1][1]);
					ctx.lineWidth = width * (.25 + (s.pressure[i] ?? .5) * 1.5);
					if (s.appearance === "dotted") {
						ctx.lineDashOffset = traveled;
						traveled += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]);
					}
					ctx.lineTo(p[0], p[1]);
					ctx.stroke();
				} else if (q && s.smooth && (s.tool === "pen" || s.tool === "highlight")) ctx.quadraticCurveTo(p[0], p[1], p[0] + (q[0] - p[0]) * s.smooth / 2, p[1] + (q[1] - p[1]) * s.smooth / 2);
				else ctx.lineTo(p[0], p[1]);
			}
			if (s.tool === "polygon") ctx.closePath();
			if (s.tool === "arrow") {
				if (s.appearance === "dashed" || s.appearance === "dotted") {
					ctx.stroke();
					ctx.setLineDash([]);
					ctx.beginPath();
				}
				/** @param {number[]} from @param {number[]} to */
				const arrow = (from, to) => {
					const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
					const length = Math.min(Math.hypot(to[1] - from[1], to[0] - from[0]) * .65, Math.max(12 * base, width * 4));
					for (const d of [-.52, .52]) {
						ctx.moveTo(to[0], to[1]);
						ctx.lineTo(to[0] - length * Math.cos(a + d), to[1] - length * Math.sin(a + d));
					}
				};
				if (s.head !== "start") arrow(A, B);
				if (s.head === "both" || s.head === "start") arrow(B, A);
			}
		}
		if (s.fill && [
			"polygon",
			"rect",
			"ellipse"
		].includes(s.tool)) ctx.fill();
		if (!s.pressure?.length || s.tool !== "pen") ctx.stroke();
		ctx.restore();
	}
}
/** @param {CanvasRenderingContext2D} ctx @param {number} x @param {number} y @param {string} label @param {string} color @param {number} [r] */
function paintPin(ctx, x, y, label, color, r = 12) {
	ctx.save();
	ctx.beginPath();
	ctx.arc(x, y, r, 0, 2 * Math.PI);
	ctx.fillStyle = color;
	ctx.fill();
	ctx.strokeStyle = "#fff";
	ctx.lineWidth = r / 7;
	ctx.stroke();
	ctx.font = `700 ${Math.round(r * (label.length > 2 ? .75 : 1))}px Arial, sans-serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillStyle = "#10111a";
	ctx.fillText(label, x, y + r * .06);
	ctx.restore();
}
// src/lib/history.js
/** @typedef {import('./types.js').Version} Version */
/** @typedef {import('./types.js').Change} Change */
var lanes = [
	"captions",
	"graphics",
	"voice",
	"music",
	"cut",
	"other"
];
/** Changes are expressed in the new version's seconds. A cut gives its new
* position and the duration that disappeared from the previous version.
* @param {unknown} list @param {number} [duration] @returns {Change[]} */
function cleanChanges(list, duration) {
	if (list == null) return [];
	if (!Array.isArray(list) || list.length > 500) throw new RangeError("Provide up to 500 changes");
	return list.map((item) => {
		const { kind, from, to, removed, text } = item || {};
		if (!lanes.includes(kind) || !Number.isFinite(from) || from < 0 || duration && from > duration || to != null && (!Number.isFinite(to) || to < from || duration && to > duration) || kind === "cut" && (!Number.isFinite(removed) || removed <= 0)) throw new RangeError("Invalid change range or cut duration");
		return {
			kind,
			from,
			...to != null ? { to } : {},
			...kind === "cut" ? { removed } : {},
			text: String(text || kind).trim().slice(0, 240)
		};
	}).sort((a, b) => a.from - b.from);
}
/** Walk parents, never infer an edit after an intermediate version was removed.
* @param {Version[]} versions @param {number} low @param {number} high */
function cutMap(versions, low, high) {
	const steps = [];
	let n = high;
	while (n > low) {
		const version = versions.find((v) => v.n === n);
		if (!version?.parent || version.parent >= n || version.parent < low) return null;
		steps.push((version.changes || []).filter((c) => c.kind === "cut" && c.removed));
		n = version.parent;
	}
	return steps.some((s) => s.length) ? steps : null;
}
/** @param {ReturnType<typeof cutMap>} map @param {number} seconds @param {boolean} toOlder */
function alignedTime(map, seconds, toOlder) {
	let t = seconds;
	if (!map) return t;
	if (toOlder) for (const cuts of map) {
		const at = t;
		for (const cut of cuts) if (at >= cut.from) t += cut.removed || 0;
	}
	else for (const cuts of [...map].reverse()) for (const cut of cuts) {
		if (t < cut.from) break;
		if (t < cut.from + (cut.removed || 0)) return null;
		t -= cut.removed || 0;
	}
	return t;
}
export { bounds as a, paintPin as c, TOOLS as i, styleMenu as l, cleanChanges as n, drawShapes as o, cutMap as r, markStyle as s, alignedTime as t };

