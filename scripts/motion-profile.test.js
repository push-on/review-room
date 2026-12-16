import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, fitPicture, inView, posterPicture, profile, transform } from '../src/lib/client/motion-profile.js';

const box = (left, top, width, height) => ({ left, top, width, height });

test('Card travel uses the visible media, including portrait video and still poster padding', () => {
	const wide = box(10, 32, 640, 360);
	assert.deepEqual(posterPicture(wide, 3840, 2160, false), wide);
	assert.deepEqual(posterPicture(wide, 1080, 1920, false), box(228.75, 32, 202.5, 360));
	assert.deepEqual(posterPicture(wide, 344, 344, true), box(158, 40, 344, 344));
	assert.deepEqual(posterPicture(box(0, 0, 160, 160), 624, 344, true), box(2, 37, 156, 86));
	const fitted = fitPicture(box(44, 70, 1080, 810), 1920, 1080);
	assert.deepEqual(fitted, box(44, 171.25, 1080, 607.5));
	assert.equal(transform(fitted, box(1, 2, 270, 151.875)), 'translate3d(1px,2px,0) scale(0.25,0.25)');
});

test('collapsed, hidden and invalid targets skip the picture animation', () => {
	for (const target of [box(4, 20, 0, 0), box(-20, 0, 20, 20), box(0, 81, 30, 25), box(NaN, 20, 30, 30)])
		assert.equal(inView(target, 120, 80), false);
	assert.equal(inView(box(-10, 10, 100, 100), 120, 80), true);
});

test('motion controls clamp preferences and recover defaults independently', () => {
	assert.deepEqual(profile(null), defaults);
	assert.deepEqual(profile({ open: 145, back: NaN, press: 5, ease: Infinity }),
		{ open: 145, back: defaults.back, press: 1, ease: defaults.ease });
	assert.deepEqual(profile({ open: 0, back: 900, press: .25, ease: .02 }),
		{ open: 120, back: 400, press: .94, ease: .45 });
	assert.deepEqual(profile({ open: 350, back: 170, press: .954, ease: .92 }),
		{ open: 350, back: 170, press: .954, ease: .92 });
});
