import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'svelte/compiler';
import { toolPosition, dropTools } from '../src/lib/client/tool-dock.js';
import { reviewBundle } from './fixtures/review-bundle.js';

test('a toolbar outro belongs to its visibility toggle and cannot hold the player over the library', () => {
	const component = name => readFileSync('src/lib/components/' + name + '.svelte', 'utf8');
	const { fragment } = parse(component('review/ToolDock'), { modern: true });
	const dock = fragment.nodes.find(n => n.type === 'RegularElement' && n.name === 'div');
	const fly = dock.attributes.find(a => a.type === 'TransitionDirective' && a.name === 'flyPanel');
	assert.ok(fly.intro && fly.outro, 'keep both directions of toolbar auto-hide');
	// A global transition also runs when the entire route is removed. Svelte
	// then delays disposal of the video, keyboard handlers and review stream.
	assert.ok(!fly.modifiers.includes('global'));
	assert.match(component('app/Library'), /\.library\s*\{[^}]*background:\s*var\(--paper\)/);
});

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
