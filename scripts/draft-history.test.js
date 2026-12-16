import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewBundle } from './fixtures/review-bundle.js';

const { Markup, Review } = await reviewBundle();

function storage(t) {
	const saved = new Map();
	const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
	Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
		getItem: key => saved.get(key) ?? null,
		setItem: (key, value) => saved.set(key, value),
		removeItem: key => saved.delete(key)
	} });
	t.after(() => {
		if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
		else delete globalThis.localStorage;
	});
	return saved;
}

test('discard is immediate and restores a complete draft in one undo, with its prior history', t => {
	const saved = storage(t);
	const m = new Markup(() => 16 / 9);
	m.load('fixture', 'studio', 'cut', 3, 'render');
	m.writing = true;
	m.change({ text: 'Match here', start: 3.125, end: 5.75 });
	m.choose('rect');
	m.begin([.2, .3], 800, 450);
	m.move([.4, .5], 800, 450, false);
	m.end();
	m.choose('pin');
	m.begin([.3, .35], 800, 450);
	m.end();
	m.change({ pins: [{ ...m.data.pins[0], note: 'Highlight' }] });
	const beforeFiles = m.data;
	m.setPaths(['D:\\Examples\\one.png', 'D:\\Examples\\two.wav']);
	const original = m.data;
	const session = m.draftSession;
	m.flush();
	const key = 'rr:draft:fixture:studio:cut:3:render';
	const stored = saved.get(key);
	assert.ok(stored);
	assert.equal(m.discard(), true);
	assert.ok(!m.dirty && !m.writing && m.canUndo && !m.canRedo);
	assert.ok(m.draftSession > session);
	assert.equal(saved.has(key), false);
	assert.equal(m.undoTarget, m.data);
	assert.deepEqual(m.selected, []);
	m.undo();
	assert.equal(m.undoTarget, null);
	assert.equal(m.data, original);
	assert.equal(m.writing, true);
	assert.equal(saved.get(key), stored);
	m.redo();
	assert.ok(!m.writing && !m.dirty);
	assert.equal(saved.has(key), false);
	m.undo();
	m.undo();
	assert.equal(m.data, beforeFiles);
	m.redo();
	assert.equal(m.data, original);
	m.flush();
});

test('restoring a minimised audio or video note returns to its original time and range', t => {
	const previous = globalThis.cancelAnimationFrame;
	globalThis.cancelAnimationFrame = () => {};
	t.after(() => {
		if (previous) globalThis.cancelAnimationFrame = previous;
		else delete globalThis.cancelAnimationFrame;
	});
	for (const kind of ['audio', 'video']) {
		const project = { id: 'p', comments: [], assets: [{ id: 'clip', versions: [{ kind, dur: 50, n: 1 }] }] };
		const r = new Review(project, 'clip', true, new URLSearchParams(), false);
		const m = r.mark;
		m.change({ text: 'Timing', start: 14.061, end: 16 });
		m.discard();
		r.player.clock = 30;
		r.player.range(30, 33);
		m.undo();
		assert.equal(m.writing, false);
		assert.equal(m.data.text, 'Timing');
		assert.equal(r.player.clock, 14.061);
		assert.equal(r.player.start, 14.061);
		assert.equal(r.player.end, 16);
	}
});

test('empty and busy drafts do not generate a discard step, and posting clears undo', () => {
	const m = new Markup(() => 1);
	m.writing = true;
	m.discard();
	assert.ok(!m.writing && !m.canUndo && !m.undoTarget);
	m.change({ text: 'Unsent' });
	m.saving = true;
	assert.equal(m.discard(), false);
	assert.ok(m.dirty && !m.canUndo);
	m.saving = false;
	m.discard();
	m.undo();
	m.saving = true;
	m.redo();
	assert.equal(m.data.text, 'Unsent');
	m.clear();
	m.saving = false;
	m.undo();
	assert.ok(!m.canRedo && !m.canUndo && !m.dirty && !m.undoTarget);
});

test('dismissing a notification leaves keyboard undo intact and cannot hide a newer action', () => {
	const m = new Markup(() => 1);
	m.change({ text: 'First' });
	m.discard();
	const first = m.undoTarget;
	m.dismissUndo(first);
	assert.equal(m.undoTarget, null);
	assert.ok(m.canUndo);
	m.undo();
	assert.equal(m.data.text, 'First');
	m.discard();
	m.dismissUndo(first);
	assert.equal(m.undoTarget, m.data);
});

test('new text invalidates the discard action and cannot be lost by redo or undo', () => {
	const m = new Markup(() => 1);
	m.change({ text: 'First' });
	m.discard();
	const stale = m.undoTarget;
	m.writing = true;
	m.change({ text: 'Sec' });
	m.change({ text: 'Second' });
	assert.ok(stale && !m.undoTarget);
	m.undo();
	assert.equal(m.data.text, '');
	m.undo();
	assert.equal(m.data.text, 'First');
	m.redo();
	m.redo();
	assert.equal(m.data.text, 'Second');
	m.discard();
	m.undo();
	m.change({ text: 'Changed after undo' });
	m.redo();
	assert.equal(m.data.text, 'Changed after undo');
	assert.ok(!m.canRedo);
	m.flush();
});

test('editing a note preserves the draft and never changes the saved comment on discard', () => {
	const m = new Markup(() => 1);
	const note = { id: 'abc', text: 'Saved', created: 'earlier', edited: 'latest', draw: [], pins: [], t: 2 };
	m.change({ text: 'Previous draft' });
	assert.equal(m.edit(note), true);
	assert.equal(m.undoTarget?.edit, note.id);
	m.undo();
	assert.equal(m.data.text, 'Previous draft');
	assert.equal(m.data.edit, undefined);
	m.redo();
	m.change({ text: 'Edited' });
	m.discard();
	assert.equal(note.text, 'Saved');
	m.undo();
	assert.equal(m.data.edit, note.id);
	assert.equal(m.data.revision, note.edited);
	assert.equal(m.data.text, 'Edited');
	assert.ok(m.writing);
});

test('discard cannot cross a library, asset, version or comparison side', t => {
	const saved = storage(t);
	const m = new Markup(() => 1);
	for (const key of [
		['lib', 'p', 'a', 1, 'render'], ['lib', 'p', 'a', 1, 'reference'],
		['lib', 'p', 'a', 2, 'reference'], ['lib', 'p', 'b', 2, 'reference'],
		['lib2', 'p', 'b', 2, 'reference']
	]) {
		m.load(...key);
		m.undo();
		assert.ok(!m.canUndo && !m.dirty && !m.undoTarget);
		m.change({ text: 'Do not carry across reviews' });
		m.discard();
		assert.ok(m.canUndo && m.undoTarget);
	}
	assert.equal(saved.size, 0);
});
