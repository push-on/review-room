import { displayScale } from './display-scale.js';
import type { Comment, MarkStyle, Mode, Pin, Point, Shape, Side, Tool } from '#lib/types.js';
import { pinsOf } from '#lib/types.js';
import { bounds, markStyle, styleMenu } from '#lib/marks.js';
import { toast } from '#lib/client/notices.js';
import { layoutLabel } from './lettering.js';
import { transformLabel, type LabelAction } from './label-gesture.js';
import type { SmartSnap } from './smart-snap.svelte.js';
import { SelectionDrag } from './selection-drag.js';
import { prefs } from './state.svelte.js';
import { lab } from './channel.js';
import { adjustedWidth, hasBrushTip, penWidth, eraserWidth } from './brush-sizing.js';
import { within, COLORS } from './util.js';
import {
	uid,
	freehand,
	findMark,
	hit,
	trim,
	limit,
	point,
	resizeShape,
	shiftShape,
	constrain,
	distance
} from './geometry.js';

export type Draft = {
	text: string;
	localPaths?: string[];
	draw: Shape[];
	pins: Pin[];
	edit?: string;
	start?: number;
	end?: number;
	revision?: string;
};
const fresh = (): Draft => ({ text: '', draw: [], pins: [] });
// Only whole-draft changes restore the editor and playhead. Ordinary mark edits stay in place.
type Snapshot = { data: Draft; writing?: boolean };
type Step = { from: Draft; start: Point; shape?: Shape; mode: Mode; selected: string[]; straight: boolean };

export class Markup {
	constructor(private aspect: () => number, private onRestore?: () => void) {}
	tool = $state<Mode>('select');
	color = $state(COLORS[0]);
	size = $state(2);
	trimDiameter = $state(28);
	brushEnabled = $derived(lab && prefs.labBrush && hasBrushTip(this.tool));
	sizing = $state.raw<{
		slot: 0 | 1; id: number; at: Point; left: number; initial: number; value: number;
	} | null>(null);
	brushWidth = $derived(this.sizing?.value ?? (this.tool === 'trim' ? this.trimDiameter : this.size));
	stepBrush(by: number) {
		if (!this.brushEnabled || this.sizing || this.active || this.saving || this.inline) return;
		const erasing = this.tool === 'trim';
		const { min, max, step } = erasing ? eraserWidth : penWidth;
		const next = within(this.brushWidth + step * by, min, max);
		if (erasing) this.trimDiameter = next;
		else this.size = next;
	}
	opacity = $state(1);
	fill = $state(false);
	head = $state<Shape['head']>('end');
	font = $state(28);
	label = $state('');
	inline = $state.raw<{
		slot: 0 | 1;
		id: string;
		value: string;
		anchor: Point;
		aspect: number;
		shape: Shape;
		before: Draft;
		existing: boolean;
	} | null>(null);
	selected = $state<string[]>([]);
	show = $state(true);
	data = $state.raw<Draft>(fresh());
	preview = $state.raw<Shape | null>(null);
	polygon = $state.raw<Point[]>([]);
	active = $state(false);
	selectionDrag = $state.raw<SelectionDrag | null>(null);
	labelDrag = $state.raw<{
		slot: 0 | 1; id: number; action: LabelAction; x: number; y: number; w: number; h: number;
		base: Shape; before: Draft; direct: boolean; moved: boolean;
	} | null>(null);
	writing = $state(false);
	saving = $state(false);
	dirty = $derived(!!(this.data.edit || this.data.text.trim() || this.data.draw.length || this.data.pins.length || this.data.localPaths?.length));
	draftSession = 0;
	selectedShapes = $derived(this.data.draw.filter((s) => this.selected.includes(s.id!)));
	selectedPin = $derived(this.data.pins.find((q) => this.selected.includes(q.id!)));
	targetTool = $derived(this.tool === 'select' ? this.selectedShapes[0]?.tool : this.tool);
	styleOptions = $derived(prefs.labContext ? styleMenu(this.targetTool) : undefined);
	currentStyle = $derived.by(() => {
		const menu = this.styleOptions;
		if (!menu) return;
		const value = this.tool === 'select' ? this.selectedShapes[0]?.appearance : prefs.labStyles[menu.id];
		return value && menu.choices.includes(value) ? value : menu.choices[0];
	});
	private undoSteps = $state.raw<Snapshot[]>([]);
	private redoSteps = $state.raw<Snapshot[]>([]);
	private replacement = $state.raw<Draft | null>(null);
	undoTarget = $derived(
		this.replacement === this.data && !this.active && !this.inline && !this.sizing &&
		!this.saving && !this.polygon.length ? this.replacement : null
	);
	canUndo = $derived(!!this.undoSteps.length || !!this.polygon.length);
	canRedo = $derived(!!this.redoSteps.length);
	private key = '';
	private step?: Step;
	get straightStroke() { return !!this.step?.straight; }
	private beforeProperty?: Draft;
	private timer?: ReturnType<typeof setTimeout>;
	private failed = false;
	private storeLater() {
		clearTimeout(this.timer);
		this.timer = setTimeout(() => this.flush(), 200);
	}
	flush() {
		clearTimeout(this.timer);
		if (!this.key) return;
		try {
			if (this.dirty) localStorage.setItem(this.key, JSON.stringify(this.selectionDrag?.before ?? this.labelDrag?.before ?? this.data));
			else localStorage.removeItem(this.key);
		} catch {
			if (!this.failed) toast.error('Browser storage is full. Keep this tab open until you post.');
			this.failed = true;
		}
	}
	load(library: string, pid: string, aid: string, n: number, side: Side) {
		const key = ['rr:draft', library, pid, aid, n, side].join(':');
		if (!library || key === this.key) return;
		this.finishText();
		this.cancel();
		this.flush();
		this.key = key;
		this.data = fresh();
		this.resetHistory();
		try {
			const text = localStorage.getItem(key);
			if (text) {
				const saved: Draft = JSON.parse(text);
				if (Array.isArray(saved.draw) && Array.isArray(saved.pins) && typeof saved.text === 'string')
					this.data = saved;
			}
		} catch {
			/* Ignore an older or unreadable draft. */
		}
	}
	private resetComposer() {
		this.draftSession++;
		this.replacement = null;
		this.inline = null;
		this.beforeProperty = undefined;
		this.selected = [];
		this.writing = false;
		this.polygon = [];
		this.preview = null;
	}
	private resetHistory() {
		this.resetComposer();
		this.undoSteps = [];
		this.redoSteps = [];
	}
	private replaceDraft(next: Draft) {
		if (this.saving) return false;
		this.finishText();
		this.cancel();
		const from = this.data, writing = this.writing, dirty = this.dirty;
		this.resetComposer();
		this.data = next;
		this.writing = !!next.edit;
		if (dirty || (next.edit && this.canUndo)) {
			// Keep earlier discards reachable when another note is opened.
			this.record(from, writing);
			if (dirty) this.replacement = next;
		} else if (next.edit) this.redoSteps = [];
		this.flush();
		return true;
	}
	discard() {
		return this.replaceDraft(fresh());
	}
	dismissUndo(target: Draft) {
		if (this.replacement === target) this.replacement = null;
	}
	clear() {
		this.cancel();
		this.data = fresh();
		this.resetHistory();
		this.flush();
		return true;
	}
	edit(c: Comment) {
		if (this.saving) return false;
		if (this.data.edit === c.id) {
			this.writing = true;
			return true;
		}
		this.replaceDraft({
			edit: c.id,
			text: c.text,
			localPaths: c.localPaths?.slice(),
			draw: c.draw.map((s) => ({ ...s, id: s.id || uid() })),
			pins: pinsOf(c).map((q) => ({ ...q, id: q.id || uid() })),
			start: c.t,
			end: c.end,
			revision: c.edited || c.created
		});
		this.choose('select');
		return true;
	}
	choose(mode: Mode) {
		if (this.inline) this.finishText();
		if (this.tool !== mode) this.cancel();
		if (mode === 'text') this.label = '';
		this.tool = mode;
		if (mode !== 'select') this.selected = [];
		if (mode !== 'hand' && mode !== 'zoom') this.show = true;
	}
	when(start: number, end?: number) {
		if (this.data.start == null) this.data = { ...this.data, start, end };
	}
	change(patch: Partial<Draft>) {
		const from = this.data;
		this.data = { ...from, ...patch };
		if ('text' in patch || 'pins' in patch) {
			// Typing has native undo. Keep the new text separate from an earlier discard.
			if (this.undoSteps.at(-1)?.writing !== undefined) return this.record(from);
			if (this.canRedo) this.redoSteps = [];
		}
		this.storeLater();
	}
	setPaths(localPaths: string[]) {
		if (!this.saving) this.apply({ localPaths });
	}
	private record(from: Draft, writing?: boolean) {
		if (from === this.data) return;
		this.undoSteps = [...this.undoSteps.slice(-59), { data: from, writing }];
		this.redoSteps = [];
		this.replacement = null;
		this.storeLater();
	}
	private apply(patch: Partial<Draft>) {
		const from = this.data;
		this.data = { ...from, ...patch };
		this.record(from);
	}
	private restore(item: Snapshot) {
		const inverse = { data: this.data, writing: item.writing === undefined ? undefined : this.writing };
		this.selected = [];
		this.data = item.data;
		if (item.writing !== undefined) {
			this.resetComposer();
			this.writing = item.writing;
			this.flush();
			if (this.dirty) this.onRestore?.();
		} else this.storeLater();
		return inverse;
	}
	undo() {
		if (this.saving || this.active || this.inline || this.sizing) return;
		if (this.polygon.length) {
			this.polygon = this.polygon.slice(0, -1);
			this.preview = this.polygon.length ? this.shape('polygon', this.polygon) : null;
			return;
		}
		const item = this.undoSteps.at(-1);
		if (item) {
			this.redoSteps = [...this.redoSteps, this.restore(item)];
			this.undoSteps = this.undoSteps.slice(0, -1);
		}
	}
	redo() {
		if (this.saving || this.active || this.inline || this.sizing) return;
		const item = this.redoSteps.at(-1);
		if (item) {
			this.undoSteps = [...this.undoSteps, this.restore(item)];
			this.redoSteps = this.redoSteps.slice(0, -1);
		}
	}
	private styleShape(shape: Shape, patch: Partial<Shape>) {
		const updated = { ...shape, ...patch };
		if (shape.tool !== 'text' || (patch.font == null && patch.text == null)) return updated;
		// Always resize from the starting position, even when the last preview hit a frame edge.
		const initial = this.beforeProperty?.draw.find((s) => s.id === shape.id) ?? shape;
		return layoutLabel(updated, initial.pts[0], patch.text ?? initial.text ?? '', this.aspect());
	}
	previewProperty(patch: Partial<Shape>) {
		if (!this.beforeProperty) this.beforeProperty = this.data;
		if (patch.c) this.color = patch.c;
		if (patch.smooth != null) prefs.smooth = patch.smooth;
		if (patch.w != null) this.size = patch.w;
		if (patch.font != null) this.font = patch.font;
		if (patch.opacity != null) this.opacity = patch.opacity;
		if (this.selectedShapes.length)
			this.change({
				draw: this.data.draw.map((s) => (this.selected.includes(s.id!) ? this.styleShape(s, patch) : s))
			});
	}
	commitProperty() {
		if (this.beforeProperty) this.record(this.beforeProperty);
		this.beforeProperty = undefined;
	}
	property(patch: Partial<Shape>) {
		if (patch.c) this.color = patch.c;
		if (patch.w) this.size = patch.w;
		if (patch.opacity) this.opacity = patch.opacity;
		if (patch.head) this.head = patch.head;
		if (patch.fill != null) this.fill = patch.fill;
		if (patch.font) this.font = patch.font;
		if (patch.text != null) this.label = patch.text;
		this.each((s) => this.styleShape(s, patch));
	}
	private each(fn: (s: Shape) => Shape) {
		if (!this.selectedShapes.length) return;
		this.apply({ draw: this.data.draw.map((s) => (this.selected.includes(s.id!) ? fn(s) : s)) });
	}
	chooseStyle(value: MarkStyle) {
		const menu = this.styleOptions;
		if (!menu?.choices.includes(value)) return;
		if (this.tool === 'select') {
			this.each((s) => styleMenu(s.tool)?.id === menu.id
				? { ...s, appearance: markStyle(s.tool, value).appearance }
				: s);
		} else {
			prefs.labStyles[menu.id] = value;
			if (this.polygon.length) this.preview = this.shape('polygon', this.polygon);
		}
	}
	resize(f: number) {
		this.each((s) => resizeShape(s, f));
	}
	rotate(degrees: number) {
		this.each((s) => ({ ...s, angle: ((s.angle || 0) + degrees) % 360 }));
	}
	select(ids: string[]) {
		this.selected = ids;
		const s = this.selectedShapes[0];
		if (s) {
			this.color = s.c;
			this.opacity = s.opacity ?? 1;
			this.size = s.w || 2;
			this.fill = !!s.fill;
			this.head = s.head || 'end';
			if (s.tool === 'text') {
				this.label = s.text || '';
				this.font = s.font || 28;
			}
		}
	}
	duplicate() {
		if (!this.selected.length || this.data.draw.length + this.selectedShapes.length > 200) return;
		const draw = this.selectedShapes.map((s) => ({ ...shiftShape(s, 0.02, 0.02), id: uid() }));
		const pins = this.data.pins
			.filter((q) => this.selected.includes(q.id!))
			.map((q) => ({ ...q, x: limit(q.x + 0.02), y: limit(q.y + 0.02), id: uid() }));
		if (pins.length + this.data.pins.length > 20) return;
		this.apply({ draw: [...this.data.draw, ...draw], pins: [...this.data.pins, ...pins] });
		this.select([...draw, ...pins].map((m) => m.id));
	}
	distribute(axis: 'cx' | 'cy') {
		const items = this.selectedShapes.map((s) => ({ s, v: bounds(s.pts)[axis] })).sort((a, b) => a.v - b.v);
		if (items.length < 3) return;
		const space = (items.at(-1)!.v - items[0].v) / (items.length - 1);
		this.each((s) => {
			const i = items.findIndex((q) => q.s === s),
				d = items[0].v + i * space - items[i].v;
			return shiftShape(s, axis === 'cx' ? d : 0, axis === 'cy' ? d : 0);
		});
	}
	remove(ids = this.selected) {
		if (!ids.length) return;
		this.apply({
			draw: this.data.draw.filter((s) => !ids.includes(s.id!)),
			pins: this.data.pins.filter((q) => !ids.includes(q.id!))
		});
		this.selected = this.selected.filter((id) => !ids.includes(id));
	}
	nudge(dx: number, dy: number) {
		const from = this.data;
		this.translate(from, dx, dy);
		this.record(from);
	}
	private translate(from: Draft, dx: number, dy: number) {
		this.data = {
			...this.data,
			draw: from.draw.map((s) => (this.selected.includes(s.id!) ? shiftShape(s, dx, dy) : s)),
			pins: from.pins.map((q) =>
				this.selected.includes(q.id!) ? { ...q, x: limit(q.x + dx), y: limit(q.y + dy) } : q
			)
		};
	}
	private shape(tool: Tool, pts: Point[]): Shape {
		return {
			id: uid(),
			tool,
			pts,
			c: this.color,
			w: this.size,
			opacity: this.opacity,
			fill: this.fill,
			head: this.head,
			...(this.styleOptions ? markStyle(tool, this.currentStyle) : {}),
			...(tool === 'text' ? { font: this.font, text: this.label } : {}),
			smooth: prefs.smooth
		};
	}
	private add(s: Shape) {
		if (this.data.draw.length >= 200) {
			toast.error('Post these 200 marks before adding more.');
			return;
		}
		this.apply({ draw: [...this.data.draw, s] });
		this.rememberColour(s.c);
	}
	private rememberColour(color: string) {
		if (prefs.recent[0] === color || COLORS.includes(color)) return;
		prefs.recent = [color, ...prefs.recent.filter((c) => c !== color)].slice(0, 6);
	}
	finishPolygon() {
		if (this.polygon.length >= 3) this.add(this.shape('polygon', this.polygon));
		this.polygon = [];
		this.preview = null;
	}
	private erase(p: Point, w: number, h: number, partial: boolean) {
		const id = findMark(p, this.data.draw, this.data.pins, w, h);
		if (partial) {
			const radius = this.brushEnabled ? this.trimDiameter / 2 : 14;
			const draw = this.data.draw.flatMap((s) =>
				freehand(s) && hit(p, s, w, h, radius) ? trim(s, p, w, h, radius) : [s]
			);
			if (
				(draw.length <= 200 && draw.some((s, i) => s !== this.data.draw[i])) ||
				draw.length < this.data.draw.length
			)
				this.data = { ...this.data, draw };
		} else if (id)
			this.data = {
				...this.data,
				draw: this.data.draw.filter((s) => s.id !== id),
				pins: this.data.pins.filter((q) => q.id !== id)
			};
	}
	startLabel(slot: 0 | 1, base: Shape, action: LabelAction, e: PointerEvent, w: number, h: number) {
		if (!lab || this.active || this.saving || this.inline || !base.id || base.tool !== 'text' || !w || !h) return;
		const direct = this.tool === 'text';
		this.choose('select');
		this.select([base.id]);
		this.active = true;
		this.labelDrag = { slot, id: e.pointerId, action, x: e.clientX, y: e.clientY,
			w, h, base, before: this.data, direct, moved: false };
	}
	adjustLabel(e: PointerEvent, snap?: SmartSnap | null) {
		const d = this.labelDrag;
		if (!d || e.pointerId !== d.id) return;
		const dx = (e.clientX - d.x) * displayScale(), dy = (e.clientY - d.y) * displayScale();
		if (!d.moved) {
			if (Math.hypot(dx, dy) < 3) return;
			d.moved = true;
		}
		const shape = snap ? snap.label(d.base, d.action, dx, dy, d.w, d.h, e)
			: transformLabel(d.base, d.action, dx, dy, d.w, d.h, e.shiftKey);
		this.data = shape === d.base ? d.before : {
			...d.before, draw: d.before.draw.map((s) => s.id === d.base.id ? shape : s)
		};
	}
	finishLabel(e: PointerEvent, snap?: SmartSnap | null) {
		const d = this.labelDrag;
		if (!d || e.pointerId !== d.id) return;
		this.adjustLabel(e, snap);
		this.labelDrag = null;
		this.active = false;
		if (!d.moved && d.direct) {
			this.startText(d.slot, d.base.pts[0], d.w, d.h, d.base);
			return;
		}
		this.select([d.base.id!]);
		this.record(d.before);
	}
	stepLabel(action: LabelAction, dx: number, dy: number, w: number, h: number) {
		const base = this.selectedShapes[0];
		if (!lab || this.active || this.saving || this.inline || !base || this.selected.length !== 1) return;
		const next = transformLabel(base, action, dx, dy, w, h);
		if (base === next) return;
		this.each(() => next);
		this.select([next.id!]);
	}
	startText(slot: 0 | 1, p: Point, w: number, h: number, existing?: Shape) {
		if (this.saving || this.inline || w <= 0 || h <= 0) return;
		if (!existing && this.data.draw.length >= 200) {
			toast.error('Post these 200 marks before adding more.');
			return;
		}
		this.cancel();
		this.writing = false;
		this.show = true;
		const value = existing?.text ?? (this.tool === 'text' ? this.label : '');
		this.selected = [];
		this.tool = 'text';
		this.label = '';
		const base = existing || this.shape('text', [p, p]);
		this.font = base.font || 28;
		this.color = base.c;
		this.opacity = base.opacity ?? 1;
		const anchor = base.pts[0];
		const shape = existing?.pts[1] ? existing : layoutLabel(base, anchor, value, w / h);
		this.inline = {
			slot,
			id: base.id!,
			value,
			anchor,
			aspect: w / h,
			shape,
			before: this.data,
			existing: !!existing
		};
		if (value && !existing) this.typeText(value);
	}
	typeText(value: string) {
		const draft = this.inline;
		if (!draft) return;
		const shape = layoutLabel(draft.shape, draft.anchor, value, draft.aspect);
		this.inline = { ...draft, value, shape };
		const draw = !value.trim()
			? draft.before.draw
			: draft.existing
				? draft.before.draw.map((s) => (s.id === draft.id ? shape : s))
				: [...draft.before.draw, shape];
		this.change({ draw });
	}
	finishText(cancel = false) {
		const draft = this.inline;
		if (!draft) return;
		this.inline = null;
		const save = !cancel && !!draft.value.trim();
		if (save) {
			if (this.data !== draft.before) this.record(draft.before);
			this.rememberColour(draft.shape.c);
		} else this.data = draft.before;
		if (save || draft.existing) {
			this.tool = 'select';
			this.select([draft.id]);
		} else {
			this.tool = 'text';
			this.label = '';
		}
		this.flush();
	}
	selectMark(id: string | undefined, shift: boolean) {
		if (!id) this.select([]);
		else if (shift)
			this.select(this.selected.includes(id) ? this.selected.filter((key) => key !== id) : [...this.selected, id]);
		else if (!this.selected.includes(id)) this.select([id]);
	}
	startMove(slot: 0 | 1, hit: { id: number; x: number; y: number; mark?: string }, w: number, h: number) {
		if (this.tool !== 'select' || this.active || this.saving || this.inline || !this.show ||
			!hit.mark || !this.selected.includes(hit.mark) || !(w > 0 && h > 0)) return;
		const drag = new SelectionDrag(this.data, this.selected, slot, hit.id, hit.x, hit.y, w, h);
		if (!drag.members.size) return;
		this.active = true;
		this.selectionDrag = drag;
		return drag;
	}
	moveSelection(e: PointerEvent, snap?: SmartSnap | null, finish = false) {
		const drag = this.selectionDrag;
		if (!drag || e.pointerId !== drag.id) return;
		this.data = drag.at(e, snap);
		if (!finish) return;
		this.selectionDrag = null;
		this.active = false;
		this.record(drag.before);
		this.flush();
	}
	// Sizing lives outside the draft. It cannot create timestamps, dirty the
	// note, select a comparison side or add a step to the undo history.
	startSizing(slot: 0 | 1, id: number, at: Point, left: number) {
		if (!this.brushEnabled || this.active || this.sizing || this.saving) return;
		const initial = this.brushWidth;
		this.sizing = { slot, id, at, left, initial, value: initial };
	}
	adjustBrush(clientX: number, commit = false) {
		const drag = this.sizing;
		if (!drag) return;
		const value = adjustedWidth(this.tool, drag.initial, (clientX - drag.left) * displayScale());
		if (!commit) {
			if (value !== drag.value) this.sizing = { ...drag, value };
			return;
		}
		this.sizing = null;
		if (!this.brushEnabled) return;
		if (this.tool === 'trim') this.trimDiameter = value;
		else this.size = value;
	}
	begin(p: Point, w: number, h: number, pressure?: number, straight = false) {
		const mode = this.tool;
		if (this.sizing || this.saving || mode === 'select' || mode === 'hand' || mode === 'zoom') return;
		this.show = true;
		if (mode === 'polygon') {
			if (this.polygon.length >= 3 && distance(p, this.polygon[0], w, h) < 12) this.finishPolygon();
			else if (this.polygon.length < 4000) {
				this.polygon = [...this.polygon, p];
				this.preview = this.shape(mode, this.polygon);
			}
			return;
		}
		if (mode === 'text') return;
		if (mode === 'pin' && this.data.pins.length >= 20) {
			toast.error('A note can have up to 20 pins.');
			return;
		}
		this.step = { from: this.data, start: p, mode, selected: this.selected, straight: lab && mode === 'pen' && straight };
		this.active = true;
		if (mode === 'eraser' || mode === 'trim') this.erase(p, w, h, mode === 'trim');
		else if (mode === 'pin') {
			const id = uid();
			this.data = { ...this.data, pins: [...this.data.pins, { id, x: p[0], y: p[1], note: '' }] };
			this.selected = [id];
		} else {
			const shape = this.shape(mode, [p, p]);
			if (mode === 'pen' && pressure != null && prefs.pressure) shape.pressure = [pressure, pressure];
			this.step.shape = shape;
			this.preview = shape;
		}
	}
	move(p: Point, w: number, h: number, shift: boolean, pressure?: number, straight = false) {
		const g = this.step;
		if (!g) return;
		if (g.mode === 'pin') {
			this.data = {
				...this.data,
				pins: this.data.pins.map((q) => (q.id === this.selected[0] ? { ...q, x: p[0], y: p[1] } : q))
			};
		} else if (g.mode === 'eraser' || g.mode === 'trim') this.erase(p, w, h, g.mode === 'trim');
		else if (g.shape) {
			const s = g.shape;
			// Ctrl can also straighten an in-progress pen stroke. Latch until
			// pointer-up so releasing Ctrl first cannot leave a small hook.
			if (lab && s.tool === 'pen' && straight) g.straight = true;
			if (g.straight) {
				const end = shift ? constrain(g.start, p, w, h, true) : p;
				s.pts = [g.start, distance(g.start, end, w, h) < 1 ? g.start : end];
				// Pen devices usually report zero pressure on the final event.
				if (s.pressure) s.pressure = [s.pressure[0], pressure || s.pressure.at(-1) || .5];
			} else if (freehand(s)) {
				if (distance(s.pts.at(-1)!, p, w, h) < 1) return;
				if (s.pts.length === 4000) {
					s.pts = s.pts.filter((_, i) => i % 2 === 0);
					s.pressure = s.pressure?.filter((_, i) => i % 2 === 0);
				}
				s.pts.push(p);
				s.pressure?.push(pressure ?? 0.5);
			} else s.pts[1] = shift ? constrain(g.start, p, w, h, s.tool === 'line' || s.tool === 'arrow') : p;
			this.preview = { ...s };
		}
	}
	end() {
		if (!this.step) return;
		const { from, shape } = this.step;
		if (shape) {
			if (freehand(shape) || distance(shape.pts[0], shape.pts[1], 1000, 1000) > 0.05) this.add(shape);
		} else if (this.data !== from) this.record(from);
		this.step = undefined;
		this.active = false;
		this.preview = null;
		this.flush();
	}
	cancel() {
		if (this.selectionDrag) {
			this.data = this.selectionDrag.before;
			this.selectionDrag = null;
			this.active = false;
			return true;
		}
		if (this.labelDrag) {
			this.data = this.labelDrag.before;
			this.labelDrag = null;
			this.active = false;
			return true;
		}
		if (this.sizing) {
			this.sizing = null;
			return true;
		}
		if (this.step) {
			this.data = this.step.from;
			this.selected = this.step.selected;
			this.step = undefined;
			this.active = false;
			this.preview = null;
			return true;
		}
		if (this.polygon.length) {
			this.polygon = [];
			this.preview = null;
			return true;
		}
		return false;
	}
}
