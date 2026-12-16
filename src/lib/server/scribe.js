// Only the extracted audio stream reaches ElevenLabs. Never forward a source URL,
// path, filename, project metadata or the provider's raw error text.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { HttpError } from './files.js';

/** @param {any} payload @param {number} duration @param {boolean} speakers */
export function phrases(payload, duration, speakers) {
	/** @type {{start:number,end:number,text:string,speaker?:string}[]} */
	const lines = [];
	const names = new Map();
	let spacing = '';
	for (const token of Array.isArray(payload?.words) ? payload.words : []) {
		if (typeof token?.text !== 'string') continue;
		if (token.type === 'spacing' || !token.text.trim()) {
			spacing = ' ';
			continue;
		}
		if (token.type !== 'word' || !Number.isFinite(token.start) || !Number.isFinite(token.end)) continue;
		const prev = lines.at(-1);
		const start = Math.max(0, token.start, prev?.start ?? 0);
		if (start >= duration || token.end < token.start) continue;
		const end = Math.min(duration, Math.max(start + 0.001, token.end));
		const word = token.text.replace(/\s+/g, ' ').trim();
		if (speakers && token.speaker_id && !names.has(token.speaker_id))
			names.set(token.speaker_id, 'Speaker ' + (names.size + 1));
		const speaker = names.get(token.speaker_id);
		if (!prev || prev.speaker !== speaker || start - prev.end > 0.75 || end - prev.start > 6 ||
			prev.text.length + word.length > 86 || /[.!?。！？।]["'’”)]?$/.test(prev.text)) {
			if (prev && start > prev.start) prev.end = Math.min(prev.end, start);
			lines.push({ start, end, text: word, ...(speaker ? { speaker } : {}) });
		} else {
			// Scribe supplies explicit spacing tokens, including for scripts without spaces.
			prev.text += spacing + word;
			prev.end = Math.max(prev.end, end);
		}
		spacing = '';
	}
	if (!lines.length) throw new HttpError(422, 'Scribe found no timed speech in this version.');
	return lines;
}

/** @param {string} input @param {string} output @param {number} duration @param {number} limit
 * @param {AbortSignal} signal @param {(percent:number)=>void} progress */
export function extractAudio(input, output, duration, limit, signal, progress) {
	const codec = output.endsWith('.pcm') ? ['-c:a', 'pcm_s16le', '-f', 's16le']
		: output.endsWith('.wav') ? ['-c:a', 'pcm_s16le', '-f', 'wav']
		: ['-c:a', 'libmp3lame', '-b:a', '64k'];
	return new Promise((resolve, reject) => {
		const child = spawn('ffmpeg', [
			'-nostdin', '-v', 'error', '-threads', '2', '-protocol_whitelist', 'file,pipe', '-i', input,
			'-map', '0:a:0', '-vn', '-sn', '-dn', '-map_metadata', '-1', '-map_chapters', '-1',
			'-ac', '1', '-ar', '16000', ...codec,
			'-fs', String(limit), '-nostats', '-progress', 'pipe:1', output
		], { windowsHide: true, signal, stdio: ['ignore', 'pipe', 'ignore'] });
		let pending = '', failed = false;
		child.stdout.setEncoding('utf8');
		child.stdout.on('data', (chunk) => {
			const rows = (pending + chunk).split('\n');
			pending = rows.pop() || '';
			for (const row of rows) {
				const time = /^out_time_us=(\d+)/.exec(row);
				if (time) progress(Math.min(99, Math.floor(Number(time[1]) / 1e4 / duration)));
			}
		});
		// Wait for close after an abort before releasing the file on Windows.
		child.on('error', () => { failed = true; });
		child.once('close', (code) => {
			if (signal.aborted) return reject(signal.reason);
			if (failed) return reject(new HttpError(503, 'Install FFmpeg to prepare audio for Scribe.'));
			if (code !== 0) return reject(new HttpError(422, 'No readable audio track. Check the source and FFmpeg.'));
			const bytes = fs.statSync(output, { throwIfNoEntry: false })?.size;
			if (!bytes || bytes >= limit - 4096)
				return reject(new HttpError(422, 'Audio length did not match this version. Check the source.'));
			progress(100);
			resolve(undefined);
		});
	});
}

/** @param {string} filename @param {{key:string, model:string, language:string, speakers:boolean}} options
 * @param {AbortSignal} signal @param {typeof fetch} request */
export async function scribe(filename, options, signal, request) {
	const data = new FormData();
	data.set('model_id', options.model);
	data.set('timestamps_granularity', 'word');
	data.set('diarize', String(options.speakers));
	data.set('tag_audio_events', 'false');
	if (options.language) data.set('language_code', options.language);
	data.set('file', await fs.openAsBlob(filename, { type: 'audio/mpeg' }), 'audio.mp3');
	const response = await request('https://api.elevenlabs.io/v1/speech-to-text', {
		method: 'POST', body: data, headers: { 'xi-api-key': options.key },
		redirect: 'error', signal
	});
	if (!response.ok) {
		await response.body?.cancel();
		const code = response.status;
		throw new HttpError(code, code === 401 || code === 403 ? 'Check your ElevenLabs key, speech-to-text access and available credits.'
			: code === 402 ? 'Check your ElevenLabs credit balance.'
			: code === 429 ? 'ElevenLabs is busy or your limit was reached. Try again later.'
			: code === 400 || code === 422 ? 'Scribe could not process this audio. Check the language and model.'
			: 'ElevenLabs could not complete the transcript. Try again later.');
	}
	return response.json();
}
