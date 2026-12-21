import test from 'node:test';
import assert from 'node:assert/strict';
import { indexNotes, frameIndex, noteText, rowAt } from '../src/lib/client/note-index.js';

test('timecode numbering is independent of displayed order and version', () => {
	const notes = Array.from({length:1000}, (_,i) => ({id:String(i),v:i%2}));
	const { numbers, versions } = indexNotes(notes);
	assert.equal(numbers.get('999'),500);
	assert.equal(numbers.get('0'),1);
	assert.equal(versions.get(1)[1],notes[3]);
});

test('frame lookup matches the original visibility rule for overlapping ranges, still points and gaps', () => {
	const notes = Array.from({length:1000}, (_,i) => ({t:i/12,end:i%7 ? undefined : i/12 + (i%9)+.125}));
	for (const fps of [24,30,60]) {
		const at = frameIndex(notes,fps);
		for(let frame=0;frame<2700;frame+=7){
			const t = frame/fps;
			assert.deepEqual(at(t), notes.filter(c => c.end ? t>=c.t-.001 && t<=c.end : Math.abs(t-c.t)<.65/fps));
		}
	}
});

test('search includes reply authors, text and pins, and excludes local paths', () => {
	const content = noteText({text:'Cut',author:'A',pins:[{note:'Top'}],replies:[{author:'Lee',text:'Done'}],localPaths:['private']});
	assert.equal(content,'a cut lee done top');
});

test('variable height feed handles exact boundaries and a shorter result set', () => {
	assert.deepEqual([-1,0,119,120,620,900].map(y=>rowAt([0,120,620,721],y)),[0,0,0,1,2,2]);
	assert.equal(rowAt([0],800),0);
});
