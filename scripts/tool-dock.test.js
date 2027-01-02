import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'svelte/compiler';
import { dropTools } from '../src/lib/client/tool-dock.js';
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

test('toolbar always docks at the nearest supported edge and clamps its preview', () => {
	assert.deepEqual(dropTools(100, 120, 200, 240), { dock: 'left', x: 100, y: 120 });
	assert.deepEqual(dropTools(400, 26, 600, 0), { dock: 'top', x: 400, y: 0 });
	assert.deepEqual(dropTools(8, 240, 0, 210), { dock: 'left', x: 0, y: 210 });
	assert.deepEqual(dropTools(-15, -3, 300, 100), { dock: 'left', x: 0, y: 0 });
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
