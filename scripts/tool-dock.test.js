import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toolPosition, dropTools } from '../src/lib/client/tool-dock.js';
import { reviewBundle } from './fixtures/review-bundle.js';

test('dock targets, Shift override and a rail the full height of the pane', () => {
	assert.equal(dropTools(4, 230, 820, 420).dock, 'left');
	assert.equal(dropTools(450, 12, 820, 420).dock, 'top');
	assert.deepEqual(dropTools(100, 120, 200, 240), { dock: 'float', x: .5, y: .5 });
	assert.equal(dropTools(400, 1, 600, 0, true).dock, 'float');
	assert.deepEqual(dropTools(400, 26, 600, 0), { dock: 'float', x: 2 / 3, y: .5 });
});

test('stored positions scale, clamp and keep the handle reachable after resizing', () => {
	assert.deepEqual(toolPosition('left', .1, .2, 300, 500), { x: 0, y: 250 });
	assert.deepEqual(toolPosition('top', .9, .9, 300, 500), { x: 150, y: 0 });
	assert.deepEqual(toolPosition('float', .2, .9, 300, 50), { x: 60, y: 45 });
	assert.deepEqual(toolPosition('float', NaN, 12, -40, 50), { x: 0, y: 50 });
});

test('idle Lab video hides playback chrome in place without hiding the paused header', async () => {
	const { Review, prefs } = await reviewBundle(true);
	for (const kind of ['video', 'audio', 'image']) {
		const project = { id: 'p', assets: [{ id: 'a', versions: [{ kind, dur: 30, n: 1 }] }], comments: [] };
		const r = new Review(project, 'a', true, new URLSearchParams(), false);
		r.idle = true;
		assert.ok(r.visible('header') && r.rowMounted('transport'));
		assert.equal(r.visible('transport'), kind !== 'video');
		r.movingTools = true;
		assert.ok(r.visible('transport'));
		r.movingTools = false;
		prefs.labHidePaused = false;
		assert.ok(r.visible('transport'));
		prefs.labHidePaused = true;
		r.layout.transport = 'pinned';
		assert.ok(r.visible('transport'));
		r.layout.transport = 'auto';
	}
});
