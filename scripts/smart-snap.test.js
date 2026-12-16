import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewBundle } from './fixtures/review-bundle.js';

const { SmartSnap, guideSettings, Review, prefs, Markup } = await reviewBundle(true);
const view = { width: 1000, height: 600, w: 2000, h: 1200, scale: .5, x: 1000, y: 600, dpr: 2 };
const make = (options = {}, v = view) => new SmartSnap(v, {
	grid: 'off', margins: false, settings: guideSettings(), guides: [], ...options
});
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-8, a + ' vs ' + b);
const guide = (id, fraction, axis = 'x') => ({ id, axis, fraction });
const label = { tool: 'text', id: 't', text: 'Title', c: '#fff', font: 24, pts: [[.2,.15],[.4,.25]] };

test('snapping uses screen pixels and steady release distance across zoom, DPI and aspect ratios', () => {
	for (const scale of [.25,.5,2,8]) {
		const s = make({}, {...view,scale});
		const one = 1 / (view.w*scale);
		assert.equal(s.point([.5-4*one,.5])[0],.5);
		assert.equal(s.x.kind,'centre');
		assert.equal(s.point([.5-7*one,.5])[0],.5);
		assert.equal(s.point([.5-9*one,.5])[0],.5-9*one);
		assert.equal(s.x,null);
		assert.equal(s.point([.5-6*one,.5])[0],.5-6*one);
		assert.equal(s.point([.5,.501],true)[1],.501);
		assert.equal(s.y,null);
	}
	assert.deepEqual(make({touch:true}).point([.508,.49]),[.5,.5]);
	assert.deepEqual(make().point([.998,.005]),[1,0]);
	assert.equal(make({}, {...view,scale:2,x:700}).point([.499,.5])[0],.499);
});

test('guide moves ignore themselves, snap to existing positions, mirror margins and split gaps', () => {
	const guides=[guide(1,.1),guide(2,.32),guide(3,.62)];
	const s=make({guides,guide:guides[1]});
	assert.equal(s.point([.323,.4])[0],.323);
	for (const [raw,at,kind] of [[.104,.1,'guide'],[.898,.9,'mirror'],[.364,.36,'midpoint']]) {
		near(s.point([raw,.4])[0],at);
		assert.equal(s.x.kind,kind);
	}
	assert.equal(make({guides}).point([.897,.4])[0],.897);
	const dense=make({guides:[guide(1,.33),guide(2,.338)]});
	near(dense.point([.336,.4])[0],.338);
});

test('snap anchors follow visible grid, crop, both social boundaries and linked margins', () => {
	const portrait = { width:1080, height:1920, w:1080, h:1920, scale:1, x:540, y:960, dpr:1 };
	const s=make({margins:true},portrait);
	near(s.point([.066,.128])[0],68/1080);
	near(s.y.at,243/1920);
	near(s.point([.822,.8])[0],889/1080);
	near(s.y.at,1533/1920);
	near(s.point([.914,.3])[0],986/1080);
	const ads=make({margins:true,settings:guideSettings({preset:'instagram'})},portrait);
	assert.deepEqual(ads.point([.063,.142]),[.06,.14]);
	const cropped=make({margins:true,grid:'thirds',settings:guideSettings({preset:'custom',crop:'1:1'})});
	near(cropped.point([.201,.334])[0],.2);
	assert.equal(cropped.x.kind,'crop');
	near(cropped.y.at,1/3);
	near(cropped.point([.399,.904])[0],.4);
	near(cropped.y.at,.9);
	assert.deepEqual(make().point([.201,.334]),[.201,.334]);
});

test('visible marks are targets, excluding the object being moved and marks outside the viewport', () => {
	const marks = { shapes:[label], pins:[{ x:.88,y:.79 }] };
	assert.deepEqual(make({marks}).point([.204,.247]),[.2,.25]);
	assert.deepEqual(make({marks}).point([.877,.791]),[.88,.79]);
	assert.deepEqual(make({marks,omit:label}).point([.204,.247]),[.204,.247]);
	// At 2x the upper label is out of view, even where its x extent would still be visible.
	const off=make({marks},{...view,scale:1,x:600,y:840});
	assert.equal(off.point([.203,.6])[0],.203);
});

test('text edges, centres, rotated bounds, precise override and right angles use original gesture geometry', () => {
	const s=make({guides:[guide(1,.61)]});
	const drag=(dx,dy,e={})=>s.label(label,'move',dx,dy,1000,600,e);
	near(drag(208,177).pts[1][0],.61);
	near(drag(208,177).pts[0][1],.45);
	const raw=drag(208,177,{altKey:true});
	near(raw.pts[1][0],.608);
	assert.ok(!s.x && !s.y);
	const rotated=s.label({...label,angle:90},'move',168,0,1000,600,{});
	near((rotated.pts[1][0]+rotated.pts[0][0])/2+.03,.5);
	const turn=(dx,e={})=>s.label(label,'turn',dx,0,1000,600,e);
	assert.equal(turn(88).angle,90);
	assert.equal(turn(85).angle,90);
	assert.equal(turn(83).angle,83);
	assert.equal(turn(89,{altKey:true}).angle,89);
	assert.equal(turn(76,{shiftKey:true}).angle,75);
});

test('snap feedback is transient, text movement is one undo and cancelling restores the label', () => {
	const m=new Markup(()=>5/3);
	m.data={text:'',pins:[],draw:[label]};
	const event={pointerId:1,clientX:0,clientY:0};
	const moved={...event,clientX:198,clientY:4};
	m.startLabel(0,label,'move',event,1000,600);
	const s=make();
	m.adjustLabel(moved,s);
	assert.equal(s.x.kind,'centre');
	m.cancel();
	assert.deepEqual(m.data.draw,[label]);
	m.startLabel(0,label,'move',event,1000,600);
	m.adjustLabel(moved,s);
	m.finishLabel(moved,s);
	near(m.data.draw[0].pts[0][0],.4);
	assert.ok(!JSON.stringify(m.data).includes('centre'));
	m.undo();
	assert.deepEqual(m.data.draw,[label]);
});

test('Select moves only selected draft marks at display scale and one undo restores the gesture', () => {
	const hit = { id: 7, x: 145, y: 72, mark: 'target' };
	for (const tool of ['rect', 'ellipse', 'polygon', 'line', 'arrow', 'pen', 'highlight', 'text', 'pin']) {
		const m = new Markup(() => 5/3);
		const pts = tool === 'polygon' ? [[.2,.3],[.28,.2],[.41,.35]] : [[.2,.3],[.4,.45]];
		const shape = { ...label, id: hit.mark, tool, pts, angle: 24, opacity: .8 };
		const pin = { id: hit.mark, x: .2, y: .3 };
		const before = { text: 'check here', edit: 'note', start: 4, end: 6,
			pins: tool === 'pin' ? [pin] : [], draw: tool === 'pin' ? [label] : [label, shape] };
		m.data = before;
		assert.equal(m.startMove(1,hit,500,300), undefined);
		m.select([hit.mark]);
		assert.ok(m.startMove(1,hit,500,300));
		m.moveSelection({ pointerId: 9, clientX: 50, clientY: 20 });
		assert.equal(m.data, before);
		for (let i=1; i<20; i++) m.moveSelection({ pointerId: 7, clientX: hit.x + i, clientY: hit.y + i });
		m.moveSelection({ pointerId: 7, clientX: hit.x + 50, clientY: hit.y - 15 }, null, true);
		assert.equal(m.active, false);
		const changed = m.data;
		const point = tool === 'pin' ? [changed.pins[0].x,changed.pins[0].y] : changed.draw[1].pts[0];
		near(point[0],.3);
		near(point[1],.25);
		assert.equal(changed.draw[0],label);
		assert.equal(changed.edit, 'note');
		assert.equal(changed.start,4);
		assert.equal(changed.end,6);
		if (tool !== 'pin') assert.equal(changed.draw[1].angle,24);
		m.undo();
		assert.equal(m.data,before);
		assert.equal(m.canUndo,false);
		m.redo();
		assert.equal(m.data,changed);
	}
});

test('a multi-selection stays rigid at the frame edges and cancellation restores all originals', () => {
	const m = new Markup(() => 5/3);
	const rect = { tool:'rect', id:'box', pts:[[.15,.3],[.45,.65]], c:'#fff' };
	const pin = { id:'p', x:.8, y:.5 };
	const before = { draw:[rect], pins:[pin], text:'' };
	m.data = before;
	m.select(['box','p']);
	const hit = { id: 4, x: 12, y: 12, mark:'box' };
	const d = m.startMove(0,hit,1000,600);
	const s = make({ marks:{ shapes:before.draw, pins:before.pins }, omit:d.members });
	// A small diagonal motion must not stick to either member's old position.
	m.moveSelection({pointerId:4,clientX:16,clientY:16},s);
	near(m.data.draw[0].pts[0][0],.154);
	near(m.data.pins[0].x,.804);
	m.moveSelection({pointerId:4,clientX:2012,clientY:-1012},s);
	near(m.data.pins[0].x,1);
	near(m.data.pins[0].y,.2);
	near(m.data.draw[0].pts[0][0],.35);
	near(m.data.draw[0].pts[0][1],0);
	assert.equal(m.cancel(),true);
	assert.equal(m.data,before);
	assert.equal(m.canUndo,false);
	assert.deepEqual([...m.selected],['box','p']);
});

test('translated marks snap to visible targets, allow Alt override and leave no undo step on return', () => {
	const m = new Markup(() => 5/3);
	const rect = { tool:'rect', id:'box', pts:[[.1,.15],[.3,.35]], c:'#fff' };
	const before = { text:'', draw:[rect], pins:[] };
	m.data = before;
	m.select(['box']);
	const d = m.startMove(0,{id:3,x:100,y:50,mark:'box'},1000,600);
	const s = make({ guides:[guide(1,.42)], marks:{ shapes:[rect],pins:[] }, omit:d.members });
	const e = { pointerId:3,clientX:218,clientY:50 };
	m.moveSelection(e,s);
	assert.equal(s.x.kind,'guide');
	near(m.data.draw[0].pts[1][0],.42);
	m.moveSelection({...e,altKey:true},s);
	assert.equal(s.x,null);
	near(m.data.draw[0].pts[1][0],.418);
	m.moveSelection({...e,clientX:100},s,true);
	assert.equal(m.data,before);
	assert.equal(m.canUndo,false);
});

test('snapping honours the library preference, hidden guides, review aids, Difference and audio', () => {
	const project={id:'p',assets:[{id:'a',versions:[{kind:'video',n:1,w:2000,h:1200,dur:30},{kind:'video',n:2,w:2000,h:1200,dur:30}]}],comments:[]};
	const r=new Review(project,'a',true,new URLSearchParams('l=1&r=2'),true);
	r.width=2002; r.height=600;
	const snap=()=>r.snapper(0,{pointerType:'mouse'});
	r.customGuides.lines=[guide(1,.38)];
	assert.equal(guideSettings({snap:false}).snap,false);
	assert.equal(snap().point([.381,.6])[0],.381);
	r.rulers=true;
	assert.equal(snap().point([.381,.6])[0],.38);
	prefs.labGuides.snap=false;
	assert.equal(snap(),null);
	prefs.labGuides.snap=true;
	prefs.labAids=false;
	assert.equal(snap(),null);
	prefs.labAids=true;
	r.display='difference';
	assert.equal(snap(),null);
	const a=new Review({...project,assets:[{id:'a',versions:[{kind:'audio',n:1,dur:30}]}]},'a',true,new URLSearchParams(),false);
	assert.equal(a.snapper(0,{pointerType:'mouse'}),null);
});
