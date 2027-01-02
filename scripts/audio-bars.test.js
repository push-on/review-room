import { test } from 'node:test';
import assert from 'node:assert/strict';
import { audioBars } from '../src/lib/client/audio-bars.js';

const peaks = { duration: 4, bands: [[0, 180, 0, 0], [90, 0, 0, 255]] };
const draw = (channel, map = t => t) => audioBars(peaks, channel, 16, 0, 4, map);

test('one stereo row keeps transients from either side and shows a quiet baseline', () => {
	assert.equal(draw('mix'), 'M1 165v180M5 75v360M9 254v2M13 0v510');
	assert.equal(draw('left'), 'M1 254v2M5 75v360M9 254v2M13 254v2');
	assert.equal(draw('right'), 'M1 165v180M5 254v2M9 254v2M13 0v510');
	assert.equal(audioBars({ ...peaks, bands: [peaks.bands[0]] }, 'mix', 16, 0, 4, t => t), draw('left'));
});

test('comparison skips gaps and ends, with no bars outside the mapped track', () => {
	assert.equal(draw('mix', t => t === 1 ? null : t + 1), 'M1 75v360M9 0v510');
	assert.equal(draw('mix', t => t - 3), 'M13 165v180');
	assert.equal(draw('mix', () => null), '');
});

test('zoom maps visible intervals and long files keep short peaks', () => {
	assert.equal(audioBars(peaks, 'mix', 4, 1, 2, t => t), 'M1 75v360');
	const band = new Array(120000).fill(0);
	band[80333] = 201;
	const path = audioBars({ duration: 7200, bands: [band] }, 'mix', 960, 0, 7200, t => t);
	assert.equal(path.match(/M/g).length, 240);
	assert.equal(path.match(/v402/g).length, 1);
});
