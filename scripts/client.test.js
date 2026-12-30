import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { frameTime, scrub, timelineScale } from '../src/lib/scrub.js';

test('fractional reference clocks cannot trigger slider snap seeks and long videos keep a bounded scale', () => {
	for (const duration of [0.027, 41.666625, 7200.13, 24 * 60 * 60]) {
		const scale = timelineScale(duration);
		assert.ok(scale.max <= 2000);
		assert.equal(scale.position(-1), 0);
		assert.equal(scale.position(duration + 1), scale.max);
		assert.equal(scale.seconds(scale.max), duration);
		for (const clock of [0.224613, 0.454876, 0.5549, 1.123456, duration / 2, duration - 0.001]) {
			const step = scale.position(clock);
			assert.ok(Number.isInteger(step) && step >= 0 && step <= scale.max);
			assert.equal(scale.position(scale.seconds(step)), step);
		}
	}
	for (const unknown of [0, Infinity, NaN]) {
		const scale = timelineScale(unknown);
		assert.equal(scale.position(1), 0);
		assert.equal(scale.seconds(1), 0);
	}
});
test('precision scrubbing has no jumps when entering or leaving fine control', () => {
	const first = { x: 100, y: 500, value: 10, fine: false };
	const up = scrub(first, 100, 430, 60, 600, 0, 60);
	assert.equal(up.value, 10);
	assert.equal(up.fine, true);
	const right = scrub(up, 180, 431, 60, 600, 0, 60);
	assert.equal(right.value, 11);
	const down = scrub(right, 180, 490, 60, 600, 0, 60);
	assert.equal(down.value, 11);
	assert.equal(down.fine, false);
	assert.equal(scrub(down, 260, 500, 60, 600, 0, 60).value, 19);
});

test('zoomed scrubbing stays in the displayed interval and snaps to fractional frame rates', () => {
	const first = { x: 50, y: 0, value: 200, fine: false };
	assert.equal(scrub(first, -1000, 0, 10, 500, 195, 205).value, 195);
	assert.equal(scrub(first, 1000, 0, 10, 500, 195, 205).value, 205);
	const fps = 24000 / 1001;
	assert.equal(frameTime(1, fps, 60), 24 / fps);
	assert.equal(frameTime(-2, fps, 60), 0);
	assert.equal(frameTime(83, fps, 60), 60);
});

test('app screens share the shadcn-svelte control layer', () => {
	for (const dir of ['src/lib/components/app', 'src/lib/components/review', 'src/routes']) {
		for (const file of fs.readdirSync(dir, { recursive: true })) {
			if (!file.endsWith('.svelte')) continue;
			const content = fs.readFileSync(path.join(dir, file), 'utf8');
			assert.doesNotMatch(
				content,
				/<(?:button|input|select|textarea|dialog|details|summary|progress|label|hr|kbd)\b/,
				file
			);
			assert.doesNotMatch(content, /\b(?:confirm|prompt|alert)\(/, file);
		}
	}
});

test('the version picker and change history search the same revision metadata', async () => {
	const { matchesVersion, nearbyVersions } = await import('../src/lib/version-search.js');
	const revision = {
		n: 12,
		created: '2026-12-14T09:30:00.000Z',
		status: 'in-progress',
		name: 'mix_final.wav',
		summary: 'Adjust the bridge',
		changes: [{ kind: 'music', text: 'Raise piano' }]
	};
	for (const term of [
		'v12',
		'12',
		'DEC 14',
		'2026-12',
		'In progress',
		'mix_final',
		'bridge',
		'piano',
		'music',
		'v12 piano'
	]) {
		assert.equal(matchesVersion(revision, 'In progress', term, 'Dec 14, 2026'), true, term);
	}
	for (const term of ['1', 'v1', 'approved', 'v7 piano']) {
		assert.equal(matchesVersion(revision, 'In progress', term, 'Dec 14, 2026'), false, term);
	}
	const remaining = [1, 3, 5, 6, 7, 9, 11, 12];
	assert.deepEqual(nearbyVersions(remaining, 6), [3, 5, 6, 7, 9]);
	assert.deepEqual(nearbyVersions(remaining, 1), [1, 3, 5, 6, 7]);
	assert.deepEqual(nearbyVersions(remaining, 12), [6, 7, 9, 11, 12]);
});

test('the text tool edits on the media and shares a tool icon with the cursor', () => {
	const read = (file) => fs.readFileSync(path.join('src/lib', file), 'utf8');
	const surface = read('components/review/Surface.svelte');
	const tools = read('components/review/Tools.svelte');
	assert.match(surface, /<CanvasText\b/);
	assert.match(read('components/review/CanvasText.svelte'), /<Textarea\b/);
	assert.doesNotMatch(read('client/markup.svelte.ts'), /askText|window\.prompt/);
	for (const file of [tools, surface, read('components/review/PictureMenu.svelte')]) {
		assert.match(file, /client\/tool-icons/);
	}
	for (const file of ['app/Library', 'review/Surface', 'review/Timeline', 'review/Transport']) {
		assert.match(read('components/' + file + '.svelte'), /ui\/context-menu/, file);
	}
});

test('playback speed steps, resets and cycles consistently on the compact player', async () => {
	const { stepRate, rates } = await import('../src/lib/speed.js');
	for (const [i, rate] of rates.entries()) {
		assert.equal(stepRate(rate, -1), rates[Math.max(0, i - 1)]);
		assert.equal(stepRate(rate, 1), rates[i + 1] ?? 4);
		assert.equal(stepRate(rate, 1, true), rates[i + 1] ?? 1);
		assert.equal(stepRate(rate, 0), 1);
	}
	assert.equal(stepRate(1, 1), 1.25);
	assert.equal(stepRate(2, -1), 1.75);
	assert.equal(stepRate(1.1, 1), 1.25);
	assert.equal(stepRate(Number.NaN, -1), 1);
});

test('one-click version switch toggles the chosen pair and skips missing media', async () => {
	const { alternateVersion } = await import('../src/lib/version-search.js');
	const cuts = [{ n: 1 }, { n: 4 }, { n: 5, unavailable: true }, { n: 8 }];
	assert.equal(alternateVersion(cuts, 8), 4);
	assert.equal(alternateVersion(cuts, 1), 8);
	assert.equal(alternateVersion(cuts, 8, 1), 1);
	assert.equal(alternateVersion(cuts, 4, 1), 1);
	assert.equal(alternateVersion(cuts, 1, 4), 4);
	assert.equal(alternateVersion(cuts, 4, 5), 8);
	assert.equal(alternateVersion(cuts, 8, 7), 4);
	assert.equal(alternateVersion([{ n: 3 }], 3), undefined);
	assert.equal(alternateVersion([{ n: 3 }, { n: 4, unavailable: true }], 3), undefined);
	assert.equal(alternateVersion([{ n: 1 }, { n: 3, unavailable: true }], 3), 1);
});

test('reference history keeps project versions separate and excludes unavailable files and audio', async () => {
	const { referenceOptions, rememberReference, referenceTime } = await import('../src/lib/references.js');
	const assets = [
		{ id: 'work', versions: [{ n: 1 }] },
		{
			id: 'style',
			title: 'Style',
			versions: [
				{ n: 1, kind: 'image' },
				{ n: 3, pair: {} },
				{ n: 4, unavailable: true }
			]
		},
		{ id: 'motion', title: 'Motion', versions: [{ n: 1 }] },
		{ id: 'mix', versions: [{ n: 1, kind: 'audio' }] }
	];
	const items = referenceOptions(assets, 'work');
	assert.deepEqual(
		items.map((i) => [i.key, i.video]),
		[
			['style:3', false],
			['style:1', false],
			['motion:1', true]
		]
	);
	assert.deepEqual(rememberReference(['style:1', 'motion:1'], 'motion:1'), ['motion:1', 'style:1']);
	assert.equal(rememberReference(['1', '2', '3', '4', '5', '6'], '7').length, 6);
	assert.equal(referenceTime(4, 10, 0.5), 4.5);
	assert.equal(referenceTime(4, 10, -8), 0);
	assert.equal(referenceTime(15, 10, 0), 10);
});

test('reference links select the pinned version, respect close and never redirect a detached link', async () => {
	const { attachmentRows, initialReference, referenceOptions } = await import('../src/lib/references.js');
	const assets = [
		{ id: 'work', versions: [{ n: 1 }] },
		{
			id: 'source',
			title: 'Reference',
			versions: [
				{ n: 1, kind: 'image' },
				{ n: 2, kind: 'image' }
			]
		},
		{ id: 'other', title: 'Other', versions: [{ n: 1, unavailable: true }] },
		{ id: 'off', title: 'Off', versions: [{ n: 1 }] }
	];
	const entries = [
		{ id: 'gone', asset: 'missing', version: 2 },
		{ id: 'broken', asset: 'other', version: 1 },
		{ id: 'original', asset: 'source', version: 1 }
	];
	const rows = attachmentRows(assets, entries, referenceOptions(assets, 'work'));
	assert.equal(rows[0].source, undefined);
	assert.equal(rows[0].title, 'missing');
	assert.equal(rows[1].source, undefined);
	assert.equal(rows[1].title, 'Other');
	const resolve = (query) => initialReference(new URLSearchParams(query), rows);
	assert.equal(resolve('v=1'), 'source:1');
	assert.equal(resolve('v=1&ref=off'), '');
	assert.equal(resolve('side=reference'), '');
	assert.equal(resolve('ref=off&rv=1'), 'off:1');
	assert.equal(resolve('ref=source&rv=2'), 'source:2');
	assert.equal(resolve('ref=source&rv=1&attachment=original'), 'source:1');
	assert.equal(resolve('ref=source&rv=1&attachment=expired'), null);
	assert.equal(resolve('ref=source&rv=2&attachment=original'), null);
	assert.equal(initialReference(new URLSearchParams(), rows.slice(0, 2)), '');
});

test('live attachment events preserve manual choices, fall back on removal and recover only the same ID', async () => {
	const { referenceUpdate } = await import('../src/lib/references.js');
	const a = { entry: { id: 'a' }, key: 'look:3', source: {} };
	const b = { entry: { id: 'b' }, key: 'film:1', source: {} };
	const missing = { ...a, source: undefined };
	const untouched = { pending: undefined, awaiting: undefined };
	assert.deepEqual(referenceUpdate([a, b], {}), untouched);
	assert.deepEqual(referenceUpdate([a, b], { activeId: 'b' }), untouched);
	assert.deepEqual(referenceUpdate([a, b], { selected: true }), { pending: a.key, awaiting: undefined });
	assert.deepEqual(referenceUpdate([a, b], { pending: b.key, selected: true }), {
		pending: a.key,
		awaiting: undefined
	});
	assert.deepEqual(referenceUpdate([b], { activeId: 'a' }), { pending: b.key, awaiting: undefined });
	assert.deepEqual(referenceUpdate([], { activeId: 'b' }), { pending: '', awaiting: undefined });
	assert.deepEqual(referenceUpdate([b], { pending: a.key }), { pending: b.key, awaiting: undefined });
	const outage = referenceUpdate([missing, b], { activeId: 'a', lost: true });
	assert.deepEqual(outage, { pending: b.key, awaiting: 'a' });
	assert.deepEqual(referenceUpdate([missing, b], outage), outage);
	assert.deepEqual(referenceUpdate([a, b], outage), { pending: a.key, awaiting: undefined });
	assert.deepEqual(referenceUpdate([b], { awaiting: 'a' }), untouched);
	assert.deepEqual(referenceUpdate([{ ...a, entry: { id: 'replacement' } }, b], { awaiting: 'a' }), untouched);
	assert.deepEqual(referenceUpdate([b, a], { selected: true, awaiting: 'a' }), {
		pending: b.key,
		awaiting: undefined
	});
});

test('version arrows skip missing, deleted and compared versions without wrapping', async () => {
	const { adjacentVersion: step } = await import('../src/lib/version-search.js');
	const list = [{ n: 1 }, { n: 3 }, { n: 4, unavailable: true }, { n: 5 }];
	assert.equal(step(list, 1, 1), 3);
	assert.equal(step(list, 3, 1), 5);
	assert.equal(step(list, 5, -1), 3);
	assert.equal(step(list, 5, -1, 3), 1);
	assert.equal(step(list, 1, -1), undefined);
	assert.equal(step(list, 5, 1), undefined);
});

test('desktop zoom and reset preserve the logical viewport, breakpoint and toolbar size', async () => {
	const { displayMetrics, displayQuery } = await import('../src/lib/client/display-scale.js');
	const query = '(width>=768px) and (pointer:fine)';
	for (const zoom of [1, 1.25, 1.5, 2, 3, 0.8, 0.5, 1]) {
		const browser = 1200 / zoom;
		const { width, height, scale } = displayMetrics(browser, 900 / zoom, zoom, true);
		assert.deepEqual([width, height], [1200, 900]);
		assert.equal(38 / scale * zoom, 38);
		assert.equal(displayQuery(query, scale), '(width>=' + 768 / zoom + 'px) and (pointer:fine)');
		assert.equal(displayQuery('(max-width: 767px)', scale), '(max-width: ' + 767 / zoom + 'px)');
		assert.equal(displayQuery('(width>=48rem)', scale), '(width>=' + 48 / zoom + 'rem)');
	}
	assert.deepEqual(displayMetrics(390, 844, 3, false), { width: 390, height: 844, scale: 1 });
	assert.equal(displayMetrics(330, 400, 2, true).width, 660);
});
