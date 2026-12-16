import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewBundle } from './fixtures/review-bundle.js';

const { notice, toast, holdNotice, useNotice } = await reviewBundle();

function indicator(t) {
	t.mock.timers.enable({ apis: ['setTimeout'] });
	let item;
	const unsubscribe = notice.subscribe(value => (item = value));
	t.after(() => {
		while (item) toast.dismiss(item.id);
		unsubscribe();
	});
	assert.equal(item, null);
	return () => item;
}

test('quick confirmations occupy one slot and do not replay after the latest expires', t => {
	const current = indicator(t);
	for (let i = 0; i < 12; i++) toast.success('Copied');
	toast('2× speed', { id: 'rate', duration: 1000 });
	t.mock.timers.tick(950);
	toast('1× speed', { id: 'rate', duration: 1000 });
	t.mock.timers.tick(100);
	assert.equal(current().message, '1× speed');
	t.mock.timers.tick(900);
	assert.equal(current(), null);
});

test('a successful background operation cannot mask an error or steal Undo', t => {
	const current = indicator(t);
	toast.error('No file', { description: 'Reconnect the original' });
	toast.success('Saved');
	assert.equal(current().description, 'Reconnect the original');
	let restored = 0;
	toast('Draft discarded', { action: { label: 'Undo', onClick: () => restored++ } });
	const undo = current();
	toast.info('Showing the same time');
	assert.equal(current(), undo);
	useNotice(undo);
	useNotice(undo);
	assert.equal(restored, 1);
	assert.equal(current().kind, 'error');
	t.mock.timers.tick(7000);
	assert.equal(current(), null);
});

test('reading a hint holds the action until the pointer or keyboard focus leaves', t => {
	const current = indicator(t);
	let expired = 0;
	toast('Draft discarded', { duration: 6000, onAutoClose: () => expired++ });
	const item = current();
	holdNotice(item, true);
	t.mock.timers.tick(7000);
	assert.equal(current(), item);
	holdNotice(item, false);
	t.mock.timers.tick(6000);
	assert.equal(expired, 1);
	assert.equal(current(), null);
});

test('undoing rejection from its original control also retires the old notification action', t => {
	const current = indicator(t);
	let restored = 0;
	const id = 'status:studio:clip:1';
	toast('Rejected', { id, action: { label: 'Undo', onClick: () => restored++ } });
	const stale = current();
	toast.success('Needs review', { id });
	useNotice(stale);
	assert.equal(restored, 0);
	assert.equal(current().message, 'Needs review');
	assert.equal(current().action, undefined);
});
