import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { guideSteps, lessons, lessonSeconds, lessonTime, matchLesson, videoGuide } from '../src/lib/help.js';

test('Help lists each finished lesson once and keeps owner tools and Lab trials scoped', () => {
	const files = readdirSync('static/help').filter(f => f.endsWith('.webm')).sort();
	assert.deepEqual(lessons.map(({id}) => id + '.webm').sort(), files);
	assert.equal(new Set(lessons.map(l => l.id)).size, lessons.length);
	for (const l of lessons) assert.match(l.id, /^[a-z0-9-]+$/);
	assert.equal(videoGuide(true, true).length, 54);
	for (const lab of [false, true]) {
		for (const owner of [false, true]) {
			const page = videoGuide(lab, owner);
			assert.equal(page.some(l => l.id === 'dock'), lab);
			assert.ok(page.some(l => l.id === 'move-shapes'));
			for (const id of ['card-motion','instagram','social-ads','custom-margins','rulers','move-guides','ruler-grids','smart-snap','snap-spacing','snap-text','snap-shapes','pen-tools','straight-pen','add-note'])
				assert.equal(page.some(l => l.id === id), lab);
			assert.equal(page.some(l => l.id === 'file-path'), owner);
			assert.equal(page.some(l => ['scribe','api'].includes(l.id)), false);
			for (const id of ['open-original', 'find-originals', 'bulk']) assert.equal(page.some(l => l.id === id), owner);
			assert.ok(page.some(l => l.id === 'seek'));
			const duration = page.length * lessonSeconds;
			const steps = guideSteps(duration);
			assert.ok(Number.isInteger(steps) && duration * steps <= 2000, 'no playback-to-seek feedback');
		}
	}
});

test('lesson search matches topics and alternate terms, including multiple words', () => {
	const results = (query, topic = '') => lessons.filter(l => matchLesson(l,query,topic)).map(l => l.id);
	assert.deepEqual(results('card motion', 'Lab'), ['card-motion']);
	assert.deepEqual(results('  BRUSH  radius  '),['brush-size']);
	assert.deepEqual(results('offline scribe','Playback'),[]);
	assert.deepEqual(results('rejection','Markup'),[]);
	assert.ok(results('drag local').includes('file-path'));
	assert.deepEqual(results('safezone reels'), ['instagram']);
	assert.deepEqual(results('narratives 9:16'), ['instagram']);
	assert.ok(results('hover shape').includes('tool-groups'));
	assert.deepEqual(results('ctrl straight'), ['straight-pen']);
	assert.ok(results('ruler pixels').includes('rulers'));
	assert.ok(results('drag horizontal').includes('rulers'));
	assert.ok(results('remove guides').includes('move-guides'));
	assert.ok(results('ruler percentages').includes('ruler-grids'));
	assert.ok(results('social ads').includes('social-ads'));
	assert.deepEqual(results('snap magnet'), ['smart-snap']);
	assert.deepEqual(results('snap mirror'), ['snap-spacing']);
	assert.deepEqual(results('align text'), ['snap-text']);
	assert.deepEqual(results('snap pins'), ['snap-shapes']);
	assert.deepEqual(results('move box'), ['move-shapes']);
	assert.ok(results('add comment').includes('add-note'));
	assert.deepEqual(results('duplicate recovery'), ['find-originals']);
	assert.deepEqual(results('picker read only'), ['open-original']);
	assert.equal(lessonTime(238.9),'3:58');
});
