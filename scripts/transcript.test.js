import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { Store, ff } from '../src/lib/server/core.js';
import { clearCache, moveToTrash, restore, saveSettings } from '../src/lib/server/retention.js';
import { locate } from '../src/lib/server/media.js';
import { cancelTranscript, startTranscript, transcriptStatus, transcribing } from '../src/lib/server/transcript.js';
import { phrases } from '../src/lib/server/scribe.js';
import { appStatus, scribeArgs, scribeLines } from '../src/lib/server/scribe-app.js';
import { installScribe, canInstall } from '../src/lib/server/scribe-install.js';
import { writeJSON } from '../src/lib/server/files.js';
import { currentLine, transcriptText } from '../src/lib/transcript.js';

const media = { skip: !ff().ffmpeg || !ff().ffprobe };
const sample = { language_code: 'eng', words: [
	{ start: 0, end: 0.23, type: 'word', text: 'First', speaker_id: 'speaker_0' },
	{ type: 'spacing', text: ' ' },
	{ start: 0.3, end: 0.5, type: 'word', text: 'line.', speaker_id: 'speaker_0' },
	{ type: 'spacing', text: ' ' },
	{ start: 0.6, end: 0.9, type: 'word', text: 'Next', speaker_id: 'speaker_0' },
	{ start: 1, end: 2.2, type: 'word', text: 'হ্যাঁ', speaker_id: 'speaker_1' }
] };
const options = { apiKey: 'test-fixture-private', language: 'en', consent: true, speakers: true };

function room(t, video = false, silent = false) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-transcript-'));
	t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
	const store = new Store(path.join(dir, 'data'));
	const pid = store.create('Transcript tests').id;
	const file = path.join(dir, video ? 'private.mp4' : 'private.wav');
	execFileSync('ffmpeg', ['-nostdin', '-v', 'error',
		...(video ? ['-f', 'lavfi', '-i', 'color=red:size=160x90:duration=2'] : []),
		...(silent ? [] : ['-f', 'lavfi', '-i', 'sine=frequency=220:duration=2']),
		'-metadata', 'title=private', file], { windowsHide:true });
	saveSettings(store, { mode: 'link' });
	const { asset: aid } = store.addMedia(pid, file, path.basename(file));
	return { store, file, target: { pid, aid, v: 1 } };
}

test('a brief Windows sharing conflict preserves the last saved transcript until the atomic replacement succeeds',
	{ skip: process.platform !== 'win32' }, (t) => {
		const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-transcript-rename-'));
		t.after(() => fs.rmSync(base, { recursive: true, force: true }));
		const file = path.join(base, 'v1.transcript.json');
		writeJSON(file, { saved: 1 });
		const move = fs.renameSync;
		let attempts = 0;
		t.mock.method(fs, 'renameSync', (from, to) => {
			assert.equal(JSON.parse(fs.readFileSync(file)).saved, 1);
			if (++attempts === 1) throw Object.assign(Error('busy'), { code: 'EPERM' });
			move(from, to);
		});
		writeJSON(file, { saved: 2 });
		assert.equal(attempts, 2);
		assert.equal(JSON.parse(fs.readFileSync(file)).saved, 2);
		assert.deepEqual(fs.readdirSync(base), ['v1.transcript.json']);
	});

test('Scribe app consumes timed segments and never infers a cloud engine from a language', () => {
	const local = scribeArgs('local', 'accurate', '', 'audio.wav', 'support');
	assert.deepEqual(local.slice(0, 2), ['--engine', 'local']);
	assert.ok(local.includes('--words') && !local.includes('--lang'));
	const bn = scribeArgs('deepgram', 'deepgram', 'bn', 'audio.wav', 'support');
	assert.deepEqual(bn.slice(0, 2), ['--engine', 'deepgram']);
	assert.deepEqual(bn.slice(-3), ['--lang', 'bn', 'audio.wav']);
	const segments = [
		{ start: -.1, end: 1.5, text: ' A  line. ', file: 'private' }, { start: 1, end: 20, text: 'workshopটা' },
		{ start: 2, end: 5, text: 'overrun' }, { start: '1', end: 3, text: 'invalid' }, { start: 0, end: 1, text: '' }
	];
	assert.deepEqual(scribeLines({ segments }, 2), [
		{ start: 0, end: 1, text: 'A line.' }, { start: 1, end: 2, text: 'workshopটা' }
	]);
	assert.throws(() => scribeLines({ errors: 1, segments }, 2), /incomplete/);
	assert.throws(() => scribeLines({}, 2), /no timed speech/);
	assert.ok(Object.values(appStatus()).every((v) => ['boolean', 'number'].includes(typeof v)));
});

test('Scribe app rejects implicit requests, unsafe options, key reuse and ambiguous language before starting', media, (t) => {
	const { store, target } = room(t);
	const attempt = (opts) => startTranscript(store, target, { provider: 'local', consent: true, ...opts },
		() => assert.fail('unexpected network request'));
	for (const opts of [{ consent: false }, { provider: 'unknown' }, { model: '--engine' },
		{ model: 'fast', language: 'bn' }, { model: 'accurate', language: 'fr' }, { speakers: true },
		{ apiKey: 'must-stay-private' }, { provider: 'gemini', install: true }, { provider: 'deepgram', apiKey: 'wrong' }])
		assert.throws(() => attempt(opts), (e) => e.code === 400 || e.code === 409);
	assert.equal(transcriptStatus(store, target).task, null);
});

test('opt-in installer verifies downloads, rejects redirects and does not keep partial files',
	{ skip: !canInstall() }, async (t) => {
		const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-optin-'));
		t.after(() => fs.rmSync(base, { recursive: true, force: true }));
		const abort = new AbortController();
		const noProgress = () => {};
		await assert.rejects(installScribe(abort.signal, noProgress, async () => new Response('corrupt'), base), /verification/);
		let count = 0;
		await assert.rejects(installScribe(abort.signal, noProgress, async () => {
			count++;
			return Response.redirect('https://invalid.example/unknown');
		}, base), /download/);
		assert.equal(count, 1);
		await assert.rejects(installScribe(abort.signal, () => abort.abort(), async () => new Response('cancel'), base));
		assert.deepEqual(fs.readdirSync(base), []);
	});

test('readable timed phrases, speaker labels, language, safe subtitle exports and playback gaps', () => {
	const lines = phrases(sample, 2, true);
	assert.equal(lines.length, 3);
	assert.equal(lines[0].text, 'First line.');
	assert.equal(lines[1].speaker, 'Speaker 1');
	assert.equal(lines[2].speaker, 'Speaker 2');
	assert.equal(lines[2].end, 2);
	assert.equal(currentLine(lines, 0), lines[0]);
	assert.equal(currentLine(lines, 0.55), undefined);
	assert.equal(currentLine(lines, null), undefined);
	assert.equal(currentLine(lines, 1), lines[2]);
	assert.equal(currentLine(lines, 2), undefined);
	assert.match(transcriptText(lines, 'txt'), /হ্যাঁ/);
	assert.match(transcriptText(lines, 'srt'), /2\n00:00:00,600 --> 00:00:00,900/);
	assert.match(transcriptText([{ text: '<tag>&', start: 3599.9996, end: 3601 }], 'vtt'),
		/^WEBVTT\n\n01:00:00.000 --> 01:00:01.000\n&lt;tag&gt;&amp;/);
	assert.throws(() => phrases({ words: [] }, 2, false), /no timed speech/);
});

for (const video of [false, true]) test('Scribe sends only audio and stores version-private timed text for ' + (video ? 'video' : 'audio'), media, async (t) => {
	const { store, target, file } = room(t, video);
	const { pid, aid } = target;
	let sent;
	const stub = async (url, init) => {
		const form = init.body;
		const blob = form.get('file');
		sent = { url, init, form, name: blob.name, bytes: Buffer.from(await blob.arrayBuffer()) };
		return Response.json(sample);
	};
	assert.throws(() => startTranscript(store, target, { ...options, consent: false }, stub), /Confirm/);
	assert.throws(() => startTranscript(store, target, { ...options, language: 'bogus' }, stub), /language/);
	assert.throws(() => startTranscript(store, { ...target, v: 0 }, options, stub), /explicit/);
	const job = startTranscript(store, target, options, stub);
	assert.ok(transcribing());
	assert.throws(() => startTranscript(store, target, options, stub), /Already/);
		assert.throws(() => moveToTrash(store, { pid }), /progress/);
	assert.equal(transcriptStatus(store, target).task.percent, 0);
	await job.done;
	assert.equal(job.state.stage, 'done', job.state.error);
	assert.equal(transcribing(), false);
	assert.equal(sent.url, 'https://api.elevenlabs.io/v1/speech-to-text');
	assert.equal(sent.init.headers['xi-api-key'], options.apiKey);
	assert.equal(sent.init.redirect, 'error');
	assert.equal(sent.form.get('model_id'), 'scribe_v2');
	assert.equal(sent.form.get('timestamps_granularity'), 'word');
	assert.equal(sent.form.get('diarize'), 'true');
	assert.equal(sent.form.get('language_code'), 'en');
	assert.equal(sent.name, 'audio.mp3');
	assert.equal(sent.bytes.includes('private'), false);
	assert.ok(sent.bytes.length > 1000 && sent.bytes.length < 25000);
	const result = transcriptStatus(store, target);
	assert.equal(result.transcript.lines[0].text, 'First line.');
	assert.equal(JSON.stringify(result).includes(options.apiKey), false);
	assert.deepEqual(fs.readdirSync(path.join(store.root, '.jobs')), []);
	assert.equal(JSON.stringify(store.view(store.require(pid))).includes('First line.'), false);
	assert.throws(() => locate(store, pid, aid, 'v1.transcript.json'), /Unknown/);
	assert.throws(() => startTranscript(store, target, options, stub), /already has/);
	clearCache(store);
	store.addMedia(pid, file, path.basename(file), { asset: aid });
	assert.equal(transcriptStatus(store, { ...target, v: 2 }).transcript, null);
		const id = moveToTrash(store, { pid });
		assert.throws(() => transcriptStatus(store, target), /Project not found/);
	restore(store, id);
	assert.deepEqual(transcriptStatus(store, target).transcript, result.transcript);
	const fail = startTranscript(store, target, { ...options, replace: true },
		async () => new Response(options.apiKey, { status: 401 }));
	await fail.done;
	assert.match(fail.state.error, /key/);
	assert.ok(!JSON.stringify(transcriptStatus(store, target)).includes(options.apiKey));
	assert.deepEqual(transcriptStatus(store, target).transcript, result.transcript);
	assert.ok(fs.existsSync(file));
});

test('silent media, stale cancellation and cancelled work never upload or leave audio behind', media, async (t) => {
	const { store, target } = room(t, true, true);
	let sent = 0;
	const stub = async () => { sent++; return Response.json(sample); };
	const cancelled = startTranscript(store, target, options, stub);
	assert.throws(() => cancelTranscript(store, target, 'other'), /finished/);
	await cancelTranscript(store, target, cancelled.state.id);
	assert.equal(cancelled.state.stage, 'cancelled');
	const job = startTranscript(store, target, options, stub);
	await job.done;
	assert.match(job.state.error, /audio/);
	assert.equal(sent, 0);
	assert.equal(transcriptStatus(store, target).transcript, null);
	assert.deepEqual(fs.readdirSync(path.join(store.root, '.jobs')), []);
});
