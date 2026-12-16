import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCanvas, Path2D } from '@napi-rs/canvas';
import { reviewBundle } from './fixtures/review-bundle.js';
import { drawShapes, strokeWidth } from '../src/lib/marks.js';
import { adjustedWidth, hasBrushTip, sizeGesture } from '../src/lib/client/brush-sizing.js';

const { Markup, Review, prefs, guidePath, guideSettings, guideGeometry, setMargin, rulerTicks,
	nextGuide, measurement, toSource, toScreen, sampleColor, FrameProbe,
	CustomGuides, guidePosition, guideFraction, guideLabel } =
	await reviewBundle();

test('only the chosen modifier and a primary press can start brush sizing', () => {
	const start = { button: 0, buttons: 1, pointerType: 'mouse', shiftKey: true };
	assert.ok(sizeGesture(start));
	assert.equal(sizeGesture(start, 'Alt'), false);
	assert.ok(sizeGesture({ ...start, shiftKey: false, altKey: true }, 'Alt'));
	assert.equal(sizeGesture({ ...start, altKey: true }, 'Alt'), false);
	assert.ok(sizeGesture({ ...start, pointerType: 'pen' }));
	for (const other of [{ button: 1 }, { button: 2 }, { buttons: 3 }, { pointerType: 'touch' },
		{ shiftKey: false }, { altKey: true }, { metaKey: true }, { ctrlKey: true }])
		assert.equal(sizeGesture({ ...start, ...other }), false);
	for (const tool of ['pen', 'highlight', 'trim']) assert.ok(hasBrushTip(tool));
	for (const tool of ['select', 'pin', 'eraser', 'line', 'text', 'rect', 'arrow']) assert.ok(!hasBrushTip(tool));
	assert.equal(adjustedWidth('pen', 2, -100), .5);
	assert.equal(adjustedWidth('highlight', 2, 500), 24);
	assert.equal(adjustedWidth('pen', 2, 5), 2.5);
	assert.equal(adjustedWidth('trim', 28, -300), 4);
	assert.equal(adjustedWidth('trim', 28, 300), 192);
});

test('keyboard sizing uses separate brush and cut widths without creating edits', () => {
	const m = new Markup(() => 1);
	m.choose('pen');
	m.stepBrush(1);
	assert.equal(m.size, 2.5);
	m.stepBrush(-5);
	assert.equal(m.size, .5);
	m.choose('trim');
	m.stepBrush(5);
	assert.equal(m.trimDiameter, 38);
	assert.equal(m.size, .5);
	m.choose('select');
	m.stepBrush(100);
	assert.equal(m.size, .5);
	assert.ok(!m.dirty && !m.canUndo);
});

test('sizing keeps the draft, selected slot, redo stack and last committed width until release', () => {
	const m = new Markup(() => 16/9);
	m.choose('pen');
	m.begin([.3, .4], 800, 450);
	m.end();
	m.undo();
	const before = m.data;
	m.startSizing(1, 17, [135, 130], 150);
	m.adjustBrush(200);
	assert.equal(m.brushWidth, 7);
	assert.equal(m.size, 2);
	assert.equal(m.sizing.slot, 1);
	assert.equal(m.cancel(), true);
	assert.equal(m.brushWidth, 2);
	m.startSizing(1, 17, [135, 130], 150);
	m.adjustBrush(200, true);
	assert.equal(m.size, 7);
	assert.equal(m.sizing, null);
	assert.equal(m.data, before);
	assert.equal(m.canUndo, false);
	assert.equal(m.canRedo, true);
	assert.equal(m.dirty, false);
	m.begin([.3, .5], 800, 450);
	m.move([.7, .5], 800, 450, false);
	m.end();
	assert.equal(m.data.draw[0].w, 7);
	m.undo();
	assert.equal(m.data, before);
	m.startSizing(0, 42, [0, 0], 0);
	m.choose('select');
	assert.equal(m.sizing, null);
	assert.equal(m.size, 7);
});

test('a tap is one undoable mark with a selectable and erasable footprint', () => {
	for (const tool of ['pen', 'highlight']) {
		const m = new Markup(() => 2);
		m.choose(tool);
		m.size = 18;
		m.begin([.5,.5], 1000, 500, .85);
		m.end();
		const original = m.data.draw[0];
		assert.deepEqual(original.pts, [[.5,.5], [.5,.5]]);
		m.undo();
		assert.equal(m.data.draw.length, 0);
		m.redo();
		m.choose('select');
		m.select([original.id]);
		m.resize(1.1);
		assert.ok(m.data.draw[0].w > 18);
		m.choose('trim');
		m.trimDiameter = 6;
		m.begin([.52,.5], 1000, 500);
		m.end();
		assert.equal(m.data.draw.length, 0);
		m.undo();
		assert.equal(m.data.draw.length, 1);
		m.choose('eraser');
		m.begin([.5,.5], 1000, 500);
		m.end();
		assert.equal(m.data.draw.length, 0);
	}
});

test('stroke eraser width is independent and the cut matches its preview diameter', () => {
	const m = new Markup(() => 2);
	m.choose('pen');
	m.begin([.1, .5], 1000, 500);
	m.move([.9, .5], 1000, 500, false);
	m.end();
	m.choose('trim');
	m.startSizing(0, 6, [500, 250], 500);
	m.adjustBrush(532, true);
	assert.equal(m.brushWidth, 60);
	m.begin([.5, .5], 1000, 500);
	m.end();
	const [a, b] = m.data.draw;
	assert.ok(Math.abs(1000 * (b.pts[0][0] - a.pts.at(-1)[0]) - 60) < 1e-5);
	m.undo();
	assert.equal(m.data.draw.length, 1);
	m.choose('pen');
	assert.equal(m.size, 2);
});

test('the tip matches painted coverage at different scales, tip styles and pen pressures', () => {
	for (const width of [400, 1000, 1920]) {
		for (const [tool, pressure, appearance] of [
			['pen', undefined, 'round'], ['pen', .8, 'flat'], ['pen', .15, 'round'], ['highlight', undefined, 'flat']
		]) {
			const canvas = createCanvas(width, 240);
			const ctx = canvas.getContext('2d');
			drawShapes(ctx, [{
				tool, c: '#00ffff', pts: [[.2, .5], [.8, .5]], w: 7, appearance,
				pressure: pressure == null ? undefined : [pressure, pressure]
			}], width, 240);
			const pixels = ctx.getImageData(width / 2, 0, 1, 240).data;
			const coverage = pixels.filter((value, i) => i % 4 === 3 && value > 0).length;
			assert.ok(Math.abs(coverage - strokeWidth(width, 7, tool, pressure)) <= 2);
		}
	}
});

test('switching off the trial restores the normal Shift gesture', () => {
	try {
		prefs.brushPreview = false;
		const m = new Markup(() => 1);
		m.choose('pen');
		m.startSizing(0, 3, [100, 100], 50);
		assert.equal(m.sizing, null);
		assert.equal(m.brushEnabled, false);
	} finally {
		prefs.brushPreview = true;
	}
});

test('Ctrl straightens one pen stroke without changing tools, width, pressure, undo or the next stroke', () => {
	const before = prefs.pressure;
	prefs.pressure = true;
	try {
		const m = new Markup(() => 16/9);
		m.choose('pen');
		m.size = 8;
		const a = [.2,.3], b = [.8,.6];
		for (const initial of [true, false]) {
			m.begin(a,800,450,.4,initial);
			m.move([.4,.6],800,450,false,.9);
			m.move([.55,.3],800,450,false,.65,!initial);
			m.move(b,800,450,false,0);
			assert.deepEqual(m.preview.pts, [a,b]);
			m.end();
			assert.equal(m.tool,'pen');
			const [line] = m.data.draw;
			assert.equal(line.w,8);
			assert.deepEqual(line.pressure,[.4,.65]);
			assert.deepEqual(line.pts,[a,b]);
			m.undo(); assert.equal(m.data.draw.length,0);
			m.redo(); assert.equal(m.data.draw.length,1);
			m.clear();
		}
		m.begin(a,800,450,undefined,true);
		m.move([.6,.33],800,450,true);
		assert.equal(m.preview.pts[1][1],a[1]);
		m.cancel();
		assert.ok(!m.dirty);
		m.begin(a,800,450,undefined,true); m.end();
		assert.deepEqual(m.data.draw[0].pts,[a,a]);
		m.begin(a,800,450); m.move([.4,.2],800,450,false); m.move(b,800,450,false); m.end();
		assert.ok(m.data.draw[1].pts.length > 2);
		m.choose('highlight');
		m.begin(a,800,450,undefined,true); m.move(b,800,450,false,undefined,true); m.end();
		assert.equal(m.data.draw[2].tool,'highlight');
		assert.ok(m.data.draw[2].pts.length > 2);
	} finally { prefs.pressure = before; }
});

test('guides follow the source frame through fit, letterboxing, pan and high DPI zoom', () => {
	const v = { width: 960, height: 540, x: 960, y: 540, w: 1920, h: 1080, scale: .5, dpr: 2 };
	assert.equal(guidePath('thirds', v), 'M320 0v540M0 180h960 M640 0v540M0 360h960');
	assert.equal(guidePath('centre', { ...v, scale: 1, x: 1060 }), 'M380 -270v1080M-580 270h1920');
	assert.equal(guidePath('margins', v), 'M48 27H912V513H48Z M96 54H864V486H96Z');
	const portrait = { ...v, w: 1080, h: 1920, x: 540, y: 960, scale: .28125 };
	assert.equal(guidePath('centre', portrait), 'M480 0v540M328.125 270h303.75');
	let guide = 'off';
	for (const next of ['thirds', 'centre', 'margins', 'off']) {
		guide = nextGuide(guide);
		assert.equal(guide, next);
	}
	assert.equal(guidePath(guide, v), '');
});

test('Safe zones and Rulers toggle independently and never change the draft or chosen grid', () => {
	for (const kind of ['image','video','audio']) {
		const project = { id: 'p', assets: [{ id: 'a', versions: [{ kind, dur: 30, n: 1 }] }], comments: [] };
		const r = new Review(project, 'a', true, new URLSearchParams(), false);
		assert.equal(r.guided, false);
		r.toggleAid('margins');
		assert.equal(r.margins, kind !== 'audio');
		assert.equal(r.rulers, false);
		r.toggleAid('rulers');
		if (kind === 'audio') {
			assert.equal(r.guided, false);
			continue;
		}
		assert.ok(r.margins && r.rulers);
		r.grid = 'thirds';
		r.toggleAid('margins');
		assert.equal(r.guide, 'thirds');
		assert.ok(r.rulers);
		r.toggleAid('rulers');
		assert.ok(!r.margins && !r.rulers && r.grid === 'thirds');
		r.toggleAid('rulers');
		r.clearAids();
		assert.equal(r.guided, false);
		assert.equal(r.mark.dirty, false);
	}
});

test('Social - Vertical posts preserves the rounded control cutout and clears the picture', () => {
	const view = { width:1080, height:1920, x:540, y:960, w:1080, h:1920, scale:1, dpr:2 };
	const settings = guideSettings();
	assert.equal(settings.preset, 'narratives');
	const geo = guideGeometry(view, 'off', true, settings);
	assert.deepEqual(geo.safe, [{x:68, y:243, w:918, h:1290}]);
	assert.equal(geo.cropPath, '');
	const ctx = createCanvas(1080,1920).getContext('2d');
	const safe = new Path2D(geo.marginPath);
	const shade = new Path2D(geo.shadePath);
	for (const [x,y,inside] of [[68.5,243.5,true],[980,857,true],[896,918,true],[935,945,false],
		[898,1500,false],[887,1532,true],[300,1534,false],[65,500,false],[540,960,true]]) {
		assert.equal(ctx.isPointInPath(safe,x,y), inside, 'safe at ' + [x,y]);
		assert.equal(ctx.isPointInPath(shade,x,y,'evenodd'), !inside, 'shade at ' + [x,y]);
	}
	const wide = { ...view, width:1920, height:1080, x:960, y:540, w:1920, h:1080 };
	const crop = guideGeometry(wide, 'centre', true, settings);
	assert.deepEqual(crop.box, {x:656.25, y:0, w:607.5, h:1080});
	assert.equal(crop.safe[0].x, 656.25 + 68 * 1080 / 1920);
	assert.equal(guideGeometry(wide, 'off', false, settings).shadePath, '');
});

test('Social ads frames the central vertical crop and keeps the safe area inside the source', () => {
	const v = { width:1080, height:1920, x:540, y:960, w:1080, h:1920, scale:1, dpr:2 };
	const settings = guideSettings({preset:'instagram',crop:'1:1'});
	const vertical = guideGeometry(v, 'centre', true, settings);
	assert.equal(vertical.cropPath,'');
	assert.deepEqual(vertical.safe,[{x:64.8,y:268.8,w:950.4,h:979.2}]);
	assert.equal(vertical.gridPath,'M540 0v1920M0 960h1080');
	const horizontal = {...v,width:1920,height:1080,x:960,y:540,w:1920,h:1080};
	const {box, safe, cropPath} = guideGeometry(horizontal, 'thirds', true, settings);
	assert.ok(cropPath);
	assert.deepEqual(box,{x:656.25, y:0,w:607.5,h:1080});
	assert.deepEqual(safe,[{x:692.7,y:151.2,w:534.6,h:550.8}]);
	for (const preset of ['action','title','both','custom','instagram','narratives']) {
		for(const crop of ['original','9:16','4:5','1:1','16:9']) {
			const options = guideSettings({preset,crop});
			const geo=guideGeometry({...v,x:720,scale:2},'thirds',true,options);
			assert.equal(geo.safe.length, preset === 'both' ? 2 : 1);
			assert.ok(geo.gridPath && geo.shadePath && geo.marginPath);
			for (const s of geo.safe) {
				assert.ok(s.x >= geo.box.x && s.y >= geo.box.y);
				assert.ok(s.x+s.w <= geo.box.x+geo.box.w && s.y+s.h <= geo.box.y+geo.box.h);
			}
		}
	}
});

test('custom edges and rulers follow the visible original through pan and high zoom', () => {
	const settings = guideSettings({preset:'custom', custom:{left:25, top:-1, right:NaN, bottom:300}});
	assert.deepEqual(settings.custom,{left:25, top:0, right:10, bottom:49});
	settings.linked = true;
	setMargin(settings,'bottom', 13);
	assert.deepEqual(Object.values(settings.custom), [13,13,13,13]);
	settings.linked = false;
	setMargin(settings,'left',9);
	const v={width:1000,height:500,x:500,y:250,w:1000,h:500,scale:1,dpr:1};
	assert.deepEqual(guideGeometry(v,'off',true,settings).safe,[{x:90,y:65,w:780,h:370}]);
	assert.equal(guideGeometry(v,'thirds',false,settings).marginPath,'');
	assert.deepEqual(guideSettings({preset:'old',units:'bad',dim:null,crop:'bad'}),guideSettings());
	const pixels = rulerTicks(v,'px'), pct = rulerTicks(v,'%');
	assert.ok(pixels.x.ticks.some(t=>t.at===500 && t.label==='500'));
	assert.ok(pct.x.ticks.some(t=>t.at===500 && t.label==='50%'));
	for (const scale of [.1,.25,1,4,64,200,2048]) {
		const a = rulerTicks({...v,scale,x:820},'px');
		for (const axis of [a.x,a.y]) {
			assert.ok(axis.ticks.every(t => t.at>=axis.from && t.at<=axis.to));
			assert.ok(axis.ticks.length <= 100);
			const labels=axis.ticks.filter(t=>t.label);
			assert.equal(labels.length,new Set(labels.map(t=>t.label)).size);
		}
	}
});

test('ruler gutters keep the full fitted picture clear on every side in both comparison layouts', () => {
	for (const [w,h] of [[1080,1920],[1920,1080],[1200,1200]]) {
		const versions = [1,2].map(n => ({kind:'video',w,h,n,dur:8}));
		const project = {id:'p',assets:[{id:'a',versions}],comments:[]};
		const r = new Review(project,'a',true,new URLSearchParams('rulers=1&l=1&r=2'),true);
		for (const [width,height] of [[1366,768],[400,880]]) {
			r.width = width; r.height = height;
			assert.equal(r.stacked, width < height);
			for (const i of [0,1]) {
				const view = r.getView(i), pad = r.rulerSize;
				assert.ok(pad > 0);
				assert.equal(view.width + pad, r.stacked ? width : Math.floor((width-2)/2));
				assert.equal(view.height + pad, r.stacked ? Math.floor((height-2)/2) : height);
				const {x,y} = rulerTicks(view,'px');
				assert.ok(x.from >= 0 && y.from >= 0);
				assert.ok(x.to <= view.width && y.to <= view.height);
				assert.ok(Math.abs(x.span-w*view.scale)<1e-6 && Math.abs(y.span-h*view.scale)<1e-6);
				assert.equal(guideFraction(x,x.from-pad/2,'px'),null);
				assert.equal(guideFraction(y,y.from-pad/2,'px'),null);
			}
		}
		r.toggleAid('rulers');
		assert.equal(r.rulerSize,0);
		assert.equal(r.getView(0).width,400);
		assert.equal(r.getView(0).height,439);
	}
});

test('guide drops use source coordinates and survive zoom, pan, units and resolution changes', () => {
	const portrait = {width:936,height:516,w:1080,h:1920,x:540,y:960,scale:516/1920,dpr:2};
	const {x,y}=rulerTicks(portrait,'px');
	assert.equal(guideFraction(x,468,'px'),.5);
	assert.equal(guideFraction(x,100,'px'),null);
	assert.equal(guideFraction(y,258,'%'),.5);
	assert.equal(guideFraction(y,183,'%',true),.35);
	assert.equal(guideFraction(y,183,'px'),Math.round(1920*183/516)/1920);
	assert.equal(guideFraction(y,NaN,'px'),null);
	const zoom=rulerTicks({...portrait,x:512,y:922,scale:2},'%');
	assert.equal(guidePosition(zoom.x,.5),524);
	assert.equal(guidePosition(zoom.y,.5),334);
	assert.equal(guideFraction(zoom.y,334,'%'),.5);
	assert.equal(guideFraction(zoom.y,-1,'%'),null);
	for (const at of [zoom.y.from,zoom.y.to]) {
		for (const units of ['px','%']) {
			const fraction=guideFraction(zoom.y,at,units,true);
			const drop=guidePosition(zoom.y,fraction);
			assert.ok(drop >= zoom.y.from && drop <= zoom.y.to);
		}
	}
	assert.equal(guideLabel(.375,1080,'px'),'405 px');
	assert.equal(guideLabel(.375,2160,'px'),'810 px');
	assert.equal(guideLabel(.375,2160,'%'),'37.5%');
});

test('custom guides stay local to the asset, persist on release and never store transient drags', (t) => {
	const stored = new Map();
	const original = Object.getOwnPropertyDescriptor(globalThis,'localStorage');
	Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
		getItem: key=>stored.get(key),
		setItem: (key,val)=>stored.set(key,val),
		removeItem: key=>stored.delete(key)
	}});
	t.after(()=>{
		if (original) Object.defineProperty(globalThis,'localStorage',original);
		else delete globalThis.localStorage;
	});
	const guides = new CustomGuides();
	guides.load('lab','p','a');
	guides.begin('y'); guides.move(.25);
	assert.equal(guides.visible.length,1);
	assert.equal(stored.size,0);
	const id = guides.commit();
	guides.begin('x'); guides.move(.25); guides.commit();
	guides.begin('y'); guides.move(.25); guides.commit();
	assert.equal(guides.lines.length,2);
	guides.begin('y',guides.lines[0]); guides.move(null);
	assert.equal(guides.visible.length,1);
	guides.draft=null;
	assert.equal(guides.lines[0].id,id);
	guides.begin('y',guides.lines[0]); guides.move(.5); guides.commit();
	assert.equal(guides.lines[0].id,id);
	assert.deepEqual(JSON.parse([...stored.values()][0]),[{axis:'y',fraction:.5},{axis:'x',fraction:.25}]);
	for (const parts of [['other','p','a'],['lab','p2','a'],['lab','p','b']]) {
		guides.load(...parts); assert.equal(guides.lines.length,0);
	}
	guides.load('lab','p','a');
	assert.equal(guides.lines[0].fraction,.5);
	guides.begin('x',guides.lines[1]); guides.move(null); guides.commit();
	assert.equal(guides.lines.length,1);
	guides.clear();
	assert.equal(stored.size,0);
});

test('ruler distance and angle are measured in source pixels and can be reprojected', () => {
	const v = { width: 960, height: 540, x: 960, y: 540, w: 1920, h: 1080, scale: .5, dpr: 2 };
	const start = toSource([300, 200], v), end = toSource([450, 400], v);
	assert.deepEqual(measurement(start, end), { length: 500, width: 300, height: 400, angle: -53.1 });
	assert.deepEqual(toScreen(start, { ...v, scale: 1 }), [120, 130]);
	assert.deepEqual(toScreen(end, v), [450, 400]);
	assert.deepEqual(measurement(start, start), { width: 0, height: 0, length: 0, angle: 0 });
});

test('one-shot inspection stays on the chosen pane and off the draft, with clean cancellation', () => {
	const probe = new FrameProbe();
	const view = { width: 600, height: 600, x: 300, y: 200, w: 600, h: 400, scale: 1, dpr: 1 };
	const currentTarget = { getBoundingClientRect: () => ({ left: 70, top: 45 }), setPointerCapture() {} };
	const e = { currentTarget, clientX: 320, clientY: 145, button: 0, buttons: 1, pointerId: 3,
		type: 'pointermove', preventDefault() {} };
	probe.arm();
	probe.start(1, { ...e, clientY: 50 }, view);
	assert.ok(probe.armed && !probe.dragging, 'letterbox is outside the picture');
	probe.start(1, e, view);
	assert.ok(!probe.armed && probe.dragging);
	assert.equal(probe.update(0, e, view), false);
	assert.equal(probe.update(1, { ...e, pointerId: 4 }, view), false);
	probe.update(1, { ...e, clientX: 750, clientY: 630, type: 'pointerup', buttons: 0 }, view);
	assert.deepEqual(probe.reading.start, [250, 0]);
	assert.deepEqual(probe.reading.end, [600, 400]);
	assert.ok(probe.reading.ruler && !probe.dragging);
	probe.update(1, { ...e, type: 'lostpointercapture' }, view);
	assert.ok(probe.active, 'post-release capture loss keeps the result');
	for (const type of ['pointercancel', 'lostpointercapture', 'pointermove']) {
		probe.start(1, e, view);
		probe.update(1, { ...e, type, buttons: 0 }, view);
		assert.ok(!probe.active);
	}
});

test('colour samples use a single source pixel, keep transparency and fail safely', (t) => {
	const old = globalThis.HTMLCanvasElement;
	t.after(() => { globalThis.HTMLCanvasElement = old; });
	const canvas = createCanvas(200, 200);
	const ctx = canvas.getContext('2d');
	ctx.fillStyle = '#00AAFF';
	ctx.fillRect(100, 60, 1, 1);
	globalThis.HTMLCanvasElement = class {
		width = 200;
		height = 200;
		getContext() { return ctx; }
		getBoundingClientRect() { return { left: 5, top: 10, width: 100, height: 100 }; }
	};
	const source = new globalThis.HTMLCanvasElement();
	const parent = { querySelector: (selector) => selector === '[data-probe-source]' ? source : null };
	assert.equal(sampleColor(parent, 55, 40), '#00AAFF');
	assert.equal(sampleColor(parent, 56, 40), '#00000000');
	assert.equal(sampleColor(parent, -5, 0), undefined);
	source.getContext = () => { throw Error('unreadable'); };
	assert.equal(sampleColor(parent, 55, 40), undefined);
});
