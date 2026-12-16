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
