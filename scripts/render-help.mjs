// Regenerate the finished, silent Help movies from two licensed local stock clips.
// node scripts/render-help.mjs /path/to/bay.mp4 /path/to/cape.mp4
// Original footage is never included in the app or published as a standalone file.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createCanvas, GlobalFonts, ImageData, loadImage } from '@napi-rs/canvas';
import { drawShapes, styleMenu } from '../src/lib/marks.js';
import { lessonSeconds, lessons } from '../src/lib/help.js';
import { guideScenes, guideIcons } from './guide-scenes.mjs';

const [bay, cape] = process.argv.slice(2);
if (!bay || !cape) throw Error('Supply the two original stock clips. See docs/help-videos.md.');
const dest = path.resolve('static/help');
fs.mkdirSync(dest, { recursive: true });
const W = 1024,
	H = 576,
	fps = 24,
	seconds = lessonSeconds;
// An optional list of IDs keeps routine edits to one lesson inexpensive.
const chosen = new Set(process.argv.slice(4));
for (const id of chosen) if (!lessons.some(item => item.id === id)) throw Error('Unknown lesson: ' + id);
const panel = '#1c1c20',
	well = '#2b2c32',
	paper = '#f9fafc',
	muted = '#bfc2cd',
	cyan = '#31e2ff';
const font = GlobalFonts.registerFromPath(
	'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
	'Inter'
)
	? 'Inter'
	: 'Arial';
const canvas = createCanvas(W, H),
	c = canvas.getContext('2d');
const logo = await loadImage('static/icon.svg');
const icons = {};
for (const name of new Set([
	...guideIcons,
	'mouse-pointer-2',
	'map-pin',
	'type',
	'pencil',
	'move-up-right',
	'square',
	'eraser',
	'ellipsis',
	'circle',
	'pentagon',
	'undo-2',
	'redo-2',
	'eye',
	'chevron-right',
	'chevron-down',
	'chevron-left',
	'history',
	'star',
	'message-square',
	'panels-top-left',
	'film',
	'folder-search',
	'folder',
	'copy',
	'check',
	'message-square-plus',
	'smartphone',
	'crop',
	'grid-2x2',
	'circle-slash',
	'drafting-compass',
	'unlink-2',
	'link-2',
	'settings-2',
	'corner-down-left'
])) {
	const file = import.meta.resolve('@lucide/svelte/icons/' + name);
	const component = fs.readFileSync(new URL(file), 'utf8').match(/from "([^"]+\.svelte)"/)?.[1];
	const source = fs.readFileSync(new URL(component || file, file), 'utf8');
	const data = JSON.parse(source.match(/__iconData = (.*?);/)[1]);
	const elements = data.node
		.map(
			([tag, attrs]) =>
				'<' +
				tag +
				' ' +
				Object.entries(attrs)
					.map(([key, value]) => key + '="' + value + '"')
					.join(' ') +
				'/>'
		)
		.join('');
	icons[name] = {};
	for (const color of [paper, muted, cyan, '#f58eac']) {
		const style =
			name === 'mouse-pointer-2' && color === paper
				? 'fill="white" stroke="#14151b"'
				: 'fill="none" stroke="' + color + '"';
		icons[name][color] = await loadImage(
			Buffer.from(
				'<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 24 24" ' +
					style +
					' stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">' +
					elements +
					'</svg>'
			)
		);
	}
}
function icon(name, x, y, size = 24, ink = muted) {
	c.drawImage(icons[name][ink], x - size / 2, y - size / 2, size, size);
}
function rect(x, y, w, h, radius, fill, stroke) {
	c.beginPath();
	c.roundRect(x, y, w, h, radius);
	if (fill) {
		c.fillStyle = fill;
		c.fill();
	}
	if (stroke) {
		c.strokeStyle = stroke;
		c.lineWidth = 1;
		c.stroke();
	}
}
function label(str, x, y, size = 20, color = paper, weight = 580) {
	c.font = weight + ' ' + size + 'px ' + font;
	c.textBaseline = 'middle';
	c.fillStyle = color;
	c.fillText(str, x, y);
}
function windowBox(x, y, w, h) {
	c.save();
	c.shadowColor = '#070a13a6';
	c.shadowBlur = 32;
	c.shadowOffsetY = 12;
	rect(x, y, w, h, 17, '#212228');
	c.restore();
	rect(x, y, w, h, 17, null, '#ffffff39');
}
function clamp(n) {
	return Math.max(0, Math.min(1, n));
}
function advance(time, start, duration) {
	const t = clamp((time - start) / duration);
	return t * t * (3 - 2 * t);
}
function pointer(time, track, presses = []) {
	let [_, x, y] = track[0];
	for (let i = 1; i < track.length; i++) {
		const [t, a, b] = track[i],
			start = track[i - 1][0];
		const ease = advance(time, start, t - start);
		x += (a - x) * ease;
		y += (b - y) * ease;
		if (time < t) break;
	}
	for (const hit of presses) {
		const p = (time - hit) / 0.45;
		if (p < 0 || p > 1) continue;
		c.save();
		c.globalAlpha = 1 - p;
		c.beginPath();
		c.arc(x, y, 9 + 29 * p, 0, Math.PI * 2);
		c.fillStyle = '#3de4f533';
		c.fill();
		c.lineWidth = 3;
		c.strokeStyle = cyan;
		c.stroke();
		c.restore();
	}
	c.save();
	c.shadowColor = '#0009';
	c.shadowBlur = 5;
	c.shadowOffsetY = 2;
	icon('mouse-pointer-2', x + 13, y + 13, 36, paper);
	c.restore();
}
function hint(text, x, y) {
	c.font = '600 20px ' + font;
	rect(x, y, c.measureText(text).width + 32, 41, 12, '#101116ee', '#ffffff3c');
	label(text, x + 16, y + 20, 20, paper);
}
const rail = ['mouse-pointer-2', 'map-pin', 'type', 'pencil', 'square', 'eraser', 'message-square-plus', 'ratio', 'ruler'];
function chrome(active, substitute) {
	rect(0, 0, W, 62, 0, '#15161a');
	rect(0, 62, 64, H - 62, 0, '#17181c');
	c.drawImage(logo, 17, 16, 30, 30);
	icon('chevron-left', 85, 31, 22);
	icon('film', 127, 31, 25, '#f58eac');
	label('Coastline', 151, 32, 21, paper, 660);
	rect(267, 11, 98, 40, 11, well, '#ffffff20');
	icon('history', 289, 31, 19, cyan);
	label('v2', 307, 32, 18);
	icon('chevron-down', 348, 31, 16);
	['message-square', 'link-2', 'settings-2', 'panels-top-left'].forEach((a, i) =>
		icon(a, 840 + 45 * i, 31, 22)
	);
	rail.forEach((a, i) => {
		const y = 93 + 41 * i;
		if (i === active) rect(9, y - 21, 46, 42, 10, '#123a45', '#217690');
		icon(i === active && substitute ? substitute : a, 32, y, 24, i === active ? cyan : muted);
		if ([3,4,5,7,8].includes(i)) {
			c.fillStyle = muted;
			c.beginPath();
			c.moveTo(44, y + 17);
			c.lineTo(52, y + 9);
			c.lineTo(52, y + 17);
			c.fill();
		}
	});
	rect(14, 445, 36, 1, 0, '#ffffff26');
	['undo-2', 'redo-2', 'eye'].forEach((i, j) => icon(i, 32, 474 + j * 38, 22));
}
function row(x, y, w, name, text, chosen = false, arrow = false) {
	if (chosen) rect(x + 6, y - 21, w - 12, 42, 10, '#16404a');
	icon(name, x + 29, y, 22, chosen ? cyan : muted);
	label(text, x + 53, y, 19, chosen ? cyan : paper);
	if (arrow) icon('chevron-right', x + w - 26, y, 19);
}
function context(t, tool) {
	const x = 295,
		y = 130,
		w = 302,
		style = styleMenu(tool);
	windowBox(x, y, w, style ? 243 : 194);
	icon('film', x + 29, y + 26, 20, '#f58eac');
	label('Coastline v2.mp4', x + 53, y + 27, 17, muted);
	row(x, y + 72, w, 'folder-search', 'Show in File Explorer', !style && t > 1.64);
	row(x, y + 117, w, 'copy', 'Copy', false, true);
	if (style)
		row(x, y + 162, w, tool === 'arrow' ? 'move-up-right' : rail[tool === 'pen' ? 3 : 2], style.title, t > 1.66, true);
	row(x, y + (style ? 208 : 162), w, 'message-square-plus', 'Add note');
	if (style && t >= 1.88) {
		const sx = x + w + 6;
		windowBox(sx, 266, 224, 162);
		for (const [j, choice] of style.choices.entries()) {
			const yy = 296 + 50 * j,
				on = (tool === 'pen' ? 2 : 1) === j && t >= 2.48;
			if (on) rect(sx + 6, yy - 22, 212, 44, 9, '#16404a');
			rect(sx + 14, yy - 15, 60, 30, 6, '#394751');
			if (style.id === 'text') {
				if (choice === 'label') rect(sx + 26, yy - 12, 36, 24, 3, '#12141a');
				if (choice === 'outline') label('Aa', sx + 33, yy + 2, 20, '#090b11', 740);
				label('Aa', sx + 31, yy, 20, '#92f6ff', 680);
			} else {
				c.save();
				c.lineCap = choice === 'flat' ? 'butt' : 'round';
				c.lineWidth = style.id === 'brush' ? 9 : 4;
				c.strokeStyle = '#92f6ff';
				if (choice === 'dotted') c.setLineDash([0.01, style.id === 'brush' ? 13 : 8]);
				if (choice === 'dashed') c.setLineDash([9, 6]);
				c.beginPath();
				c.moveTo(sx + 24, yy);
				c.lineTo(sx + 64, yy);
				c.stroke();
				c.restore();
			}
			label(choice[0].toUpperCase() + choice.slice(1), sx + 88, yy, 19, on ? cyan : paper);
			if (!j) icon('check', sx + 201, yy, 19, cyan);
		}
	}
}
function fileScene(t) {
	chrome(0);
	if (t < 1.08) hint('Right-click', 340, 79);
	else if (t < 2.55) context(t);
	else {
		rect(64, 62, 960, 514, 0, '#0003');
		const x = 245,
			y = 157;
		windowBox(x, y, 542, 250);
		icon('folder', x + 39, y + 37, 27, cyan);
		label('Exports', x + 68, y + 38, 23, paper, 650);
		rect(x + 14, y + 73, 514, 1, 0, '#ffffff22');
		[1, 2, 3].forEach((n, j) => {
			const yy = y + 108 + j * 53;
			if (n === 2) rect(x + 14, yy - 23, 514, 46, 9, '#154654', '#2892aa');
			icon('film', x + 42, yy, 24, '#f58eac');
			label('Coastline v' + n + '.mp4', x + 73, yy, 21);
			if (n === 2) icon('check', x + 490, yy, 24, cyan);
		});
	}
	pointer(
		t,
		[
			[0, 201, 196],
			[0.86, 294, 131],
			[1.25, 294, 131],
			[1.87, 496, 201],
			[2.7, 496, 201],
			[3.35, 607, 321]
		],
		[1.02, 2.49]
	);
}
function groupedScene(t) {
	chrome(t < 2.7 ? 0 : 4, t >= 2.7 ? 'circle' : undefined);
	if (t < .97) hint('Hover', 85, 239);
	else if (t < 2.7) {
		windowBox(71,199,48,128);
		for (const [i,name] of ['square','circle','pentagon'].entries()) {
			const y=223+i*40;
			if (i===0 || i===1 && t>1.74) rect(77,y-18,36,36,9,i?'#393c45':'#123f49');
			icon(name,95,y,21,i===0?cyan:muted);
		}
		if(t>1.74)hint('Ellipse',137,243);
	} else if (t > 3.55) {
		const f = advance(t, 3.55, 1.32);
		drawShapes(
			c,
			[
				{
					tool: 'ellipse',
					c: '#ffdd59',
					w: 2.4,
					pts: [
						[304 / W, 180 / H],
						[(304 + 394 * f) / W, (180 + 245 * f) / H]
					]
				}
			],
			W,
			H
		);
	}
	pointer(
		t,
		[
			[0, 200, 255],
			[0.78, 32, 257],
			[1.32, 32, 257],
			[1.97, 95, 263],
			[2.7, 95, 263],
			[3.48, 304, 180],
			[3.55, 304, 180],
			[4.87, 698, 425],
			[5.43, 761, 471]
		],
		[2.7, 3.55, 4.87]
	);
}
function styledScene(t, tool) {
	const pen = tool === 'pen',
		text = tool === 'text';
	chrome(text ? 2 : 3, tool === 'arrow' ? 'move-up-right' : undefined);
	if (t < 1.08) hint('Right-click', 337, 78);
	else if (t < 3.12) context(t, tool);
	const track = [
		[0, 76, text ? 175 : 216],
		[0.84, 292, 131],
		[1.23, 292, 131],
		[1.86, 519, 293],
		[2.06, 519, 293],
		[2.68, 740, pen ? 396 : 346],
		[3.15, 740, pen ? 396 : 346]
	];
	const f = advance(t, 3.86, 1.12);
	const presses = [1.04, 3.06, 3.86];
	if (text) {
		const wording = 'Lift shadows'.slice(0, Math.floor(clamp((t - 3.93) / 1.18) * 13));
		track.push([3.8, 328, 253], [4.03, 328, 253], [4.52, 305, 382]);
		if (t >= 3.86) {
			const x = 329,
				y = 252,
				font = 53;
			c.font = '600 ' + font + 'px Arial';
			const len = Math.max(14, c.measureText(wording).width + 6);
			drawShapes(
				c,
				[
					{
						tool: 'text',
						font,
						appearance: 'label',
						text: wording,
						c: '#6ffaff',
						pts: [
							[x / W, y / H],
							[(x + len) / W, (y + 64) / H]
						]
					}
				],
				W,
				H
			);
			if (t < 5.21) rect(x + len - 1, y + 3, 3, 51, 0, cyan);
			if (t >= 4.68 && t < 5.36) hint('Enter', 716, 263);
		}
	} else if (pen) {
		const point = (u) => [280 + 462 * u, 328 - 56 * Math.sin(u * Math.PI * 2) + 24 * Math.sin(u * Math.PI * 3)];
		const p = point(f);
		track.push([3.83, ...point(0)], [3.86, ...point(0)]);
		if (t > 3.86) {
			const pts = Array.from({ length: Math.max(2, Math.floor(161 * f)) }, (_, i) =>
				point(i / 160).map((v, k) => v / (k ? H : W))
			);
			drawShapes(c, [{ tool, c: '#ffec68', appearance: 'dotted', w: 6, pts }], W, H);
			track.push([t, ...p]);
			if (t > 5.05)
				track[track.length - 1] = [t, p[0] + 55 * advance(t, 5.05, 0.39), p[1] + 36 * advance(t, 5.05, 0.39)];
		}
	} else {
		track.push([3.82, 305, 423], [3.86, 305, 423], [4.98, 707, 193], [5.48, 775, 219]);
		if (f > 0)
			drawShapes(
				c,
				[
					{
						tool,
						c: '#fff36d',
						appearance: 'dashed',
						w: 4.6,
						pts: [
							[305 / W, 423 / H],
							[(305 + 402 * f) / W, (423 - 230 * f) / H]
						]
					}
				],
				W,
				H
			);
	}
	pointer(t, track, presses);
}
async function render(id, source, offset, scene) {
	if (chosen.size && !chosen.has(id)) return;
	const framesOfStock = 12;
	const bg = createCanvas(960, 514),
		b = bg.getContext('2d');
	const launch = (args) =>
		spawn('ffmpeg', ['-loglevel', 'error', '-nostdin', '-y', ...args], {
			windowsHide: true,
			stdio: ['pipe', 'pipe', 'inherit']
		});
	const read = launch([
		'-ss',
		String(offset),
		'-threads',
		'2',
		'-i',
		source,
		'-vf',
		'fps=24,scale=960:540,crop=960:514:0:12,eq=brightness=-0.04:saturation=0.92',
		'-frames:v',
		String(framesOfStock),
		'-pix_fmt',
		'rgba',
		'-f',
		'rawvideo',
		'pipe:1'
	]);
	read.stdin.end();
	const frames = [];
	const decoded = once(read, 'close');
	for await (const part of read.stdout) frames.push(part);
	const bytes = Buffer.concat(frames),
		size = 960 * 514 * 4;
	if ((await decoded)[0] !== 0 || bytes.length !== framesOfStock * size) throw Error('Clip too short: ' + id);
	// Serve the existing lesson until the encoder has closed the replacement.
	const file = path.join(dest, id + '.webm');
	const cache = path.resolve('.svelte-kit/help-render');
	fs.mkdirSync(cache, { recursive: true });
	const pending = path.join(cache, id + '-' + process.pid + '.webm');
	const encode = launch([
		'-f',
		'rawvideo',
		'-pix_fmt',
		'rgba',
		'-s',
		W + 'x' + H,
		'-r',
		String(fps),
		'-i',
		'pipe:0',
		'-an',
		'-sn',
		'-metadata',
		'title=Review Room / ' + id,
		'-c:v',
		'libvpx-vp9',
		'-pix_fmt',
		'yuv420p',
		'-b:v',
		'0',
		'-crf',
		'33',
		'-g',
		'48',
		'-row-mt',
		'1',
		'-threads',
		'2',
		'-speed',
		'3',
		'-deadline',
		'good',
		pending
	]);
	const encoded = once(encode, 'close');
	for (let i = 0; i < fps * seconds; i++) {
		if (i < framesOfStock)
			b.putImageData(
				new ImageData(new Uint8ClampedArray(bytes.buffer, bytes.byteOffset + i * size, size), 960, 514),
				0,
				0
			);
		c.drawImage(bg, 64, 62);
		c.save();
		scene(i / fps, bg);
		c.restore();
		if (!encode.stdin.write(canvas.data())) await once(encode.stdin, 'drain');
	}
	encode.stdin.end();
	if ((await encoded)[0] !== 0) throw Error('Encoding failed: ' + id);
	fs.renameSync(pending, file);
	console.log(id, fs.statSync(file).size);
}
await render('find-file', bay, 2, fileScene);
await render('tool-groups', cape, 2, groupedScene);
await render('brush', bay, 8, (t) => styledScene(t, 'pen'));
await render('text', cape, 6, (t) => styledScene(t, 'text'));
await render('line', bay, 12, (t) => styledScene(t, 'arrow'));
const extra = guideScenes({ c, logo, rect, windowBox, icon, label, pointer, advance, hint, row,
	paper, well, muted, cyan, panel, drawShapes });
for (const [id, scene] of Object.entries(extra)) {
	const i = lessons.findIndex(lesson => lesson.id === id);
	if (i < 0) throw Error('Unlisted help video: ' + id);
	await render(id, i % 2 ? bay : cape, (i * 2.13) % (i % 2 ? 12 : 8), scene);
}
