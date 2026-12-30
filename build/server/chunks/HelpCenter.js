import { Ft as attr, Gt as escape_html, c as ensure_array_like, f as spread_props, o as derived } from "./server2.js";
import { t as ReleaseNotice } from "./ReleaseNotice.js";
import { a as Icon, ln as tick, t as Button } from "./button.js";
import { t as Input } from "./input.js";
import { t as Range } from "./Range.js";
import { t as Choice } from "./Choice.js";
import { t as Search } from "./search.js";
import { t as X } from "./x.js";
import { n as Maximize, r as Pause, t as Audio_lines } from "./audio-lines.js";
import { t as Play } from "./play.js";
import { t as Rotate_ccw } from "./rotate-ccw.js";
// src/lib/help.js
/** Keep whole seconds exactly representable within the shared slider budget.
* @param {number} duration */
function guideSteps(duration) {
	return Math.max(1, Math.min(20, Math.floor(2e3 / duration)));
}
var lessons = [
	[
		"Library",
		"find-file",
		"Files",
		"Right-click the picture to reveal its source in the file manager.",
		"explorer folder location path original",
		true
	],
	[
		"Library",
		"card-motion",
		"Open and return",
		"Click a card. Use Back to return to the same search and scroll position. Change Open from card in Settings → Review.",
		"open from card animation motion back filter scroll project",
		false
	],
	[
		"Markup",
		"text-move",
		"Move and turn text",
		"Select a draft label. Drag its move, size or rotate handle. Hold Shift to snap to 15°.",
		"placement rotation size transform",
		false
	],
	[
		"Markup",
		"brush-size",
		"Resize the brush",
		"Hold Shift or your chosen modifier and drag. Alt + [ or ] changes one step.",
		"radius pen width size pressure shift shortcut",
		false
	],
	[
		"Library",
		"dock",
		"Move the toolbar",
		"Drag the grip to the left or top edge. Release in the middle to float, or click the grip for dock options.",
		"dock left top floating palette",
		false
	],
	[
		"Framing",
		"guides",
		"Safe margins",
		"Hover Safe zones and choose 5% + 10%. Click the main icon to hide or show the same frame.",
		"safe area rules framing thirds composition title action 5% 10%",
		false
	],
	[
		"Framing",
		"instagram",
		"Social - Vertical posts",
		"Click Safe zones for vertical posts. Keep text and logos inside the white line. Hover for Social ads.",
		"safezone safe area 9:16 safe margins shorts Instagram Narratives Reels Stories",
		false
	],
	[
		"Framing",
		"social-ads",
		"Social ads",
		"Hover over Safe zones and choose Social ads. Keep the title inside the dashed frame.",
		"vertical advertising sponsored caption 9:16 Reels Stories framing",
		false
	],
	[
		"Framing",
		"custom-margins",
		"Custom margins",
		"Hover Safe zones and choose Custom margins. Adjust one edge or link all four.",
		"crop preview shade frame title action aspect 4:5 1:1 9:16 16:9 edges mask",
		false
	],
	[
		"Framing",
		"rulers",
		"Drag out guides",
		"Click Rulers. Drag down from the top bar for a horizontal guide or right from the left bar for a vertical guide.",
		"custom rulers pixels lines alignment measurement",
		false
	],
	[
		"Framing",
		"move-guides",
		"Move or remove guides",
		"Use Select to drag a guide. Pull it back past the edge to remove it. Arrow keys nudge a focused guide.",
		"edit custom ruler delete clear keyboard",
		false
	],
	[
		"Framing",
		"ruler-grids",
		"Ruler units and grids",
		"Click px or % where the rulers meet. Hover over Rulers to choose thirds or centre lines.",
		"percentages alignment scale grid composition",
		false
	],
	[
		"Framing",
		"smart-snap",
		"Smart snapping",
		"Use the magnet under Rulers or press Q. Gold means aligned. Hold Alt during a drag for free placement.",
		"snap guides bypass magnet precision disable",
		false
	],
	[
		"Framing",
		"snap-spacing",
		"Mirror and split guides",
		"Drag a guide from the ruler. It snaps opposite another guide or halfway between two guides.",
		"snap spacing symmetric equal gap midpoint mirror align",
		false
	],
	[
		"Framing",
		"snap-text",
		"Align text",
		"Move a draft label to the centre lines. Turn it near 45° to snap, or hold Shift for 15° steps.",
		"snap align text rotation handle title center",
		false
	],
	[
		"Framing",
		"snap-shapes",
		"Align shapes and pins",
		"Drag a corner to the guide intersection. Place a pin against the shape’s edge. Release when the dashed lines turn gold.",
		"snap arrow rectangle marks draw grid position placement",
		false
	],
	[
		"Markup",
		"move-shapes",
		"Move selected shapes",
		"Press V, click a draft mark, then drag it. Shift-click another mark to move both. Esc cancels the drag.",
		"move box rectangle ellipse oval drawing pin reposition selected group multi select",
		false
	],
	[
		"Markup",
		"pen-tools",
		"Pen, Arrow and Line",
		"Click or hover over Pen for Highlighter, Arrow or Line. Press B to return to Pen.",
		"group toolbar straight draw tools A N U",
		false
	],
	[
		"Markup",
		"straight-pen",
		"Draw a straight stroke",
		"With Pen selected, hold Ctrl and drag from the start point. Add Shift to snap the angle.",
		"straight line ctrl drag pencil mark brush constrain",
		false
	],
	[
		"Feedback",
		"add-note",
		"Add a note",
		"Open Notes and click Add comment, or press C. On desktop, drag the top handle to move the window or its left edge to resize. Pin it to dock on the right.",
		"feedback comment audio video image timecode annotation",
		false
	],
	[
		"Framing",
		"inspect",
		"Measure and sample",
		"Pause in Select. Alt-click for a colour or Alt-drag to measure in source pixels. Esc clears it.",
		"inspect pixel color eyedropper ruler distance angle",
		false
	],
	[
		"Playback",
		"glide",
		"Zoom and glide",
		"Use Ctrl + plus or minus to zoom the media, or scroll over a detail. Drag with the middle button, then release to glide. Press 0 to fit.",
		"mouse wheel pan flick momentum smooth",
		false
	],
	[
		"Playback",
		"pause-hide",
		"Hide the player",
		"Let the video controls fade. Move the pointer or press Tab to bring them back. Pin to keep them visible.",
		"auto hide pause idle pin playback",
		false
	],
	[
		"Library",
		"browse",
		"Find an asset",
		"Search the project, filter by media or status, then switch between grid and list.",
		"view sort library search image audio video",
		false
	],
	[
		"Library",
		"stars",
		"Favourites",
		"Star a file and open Favourites in the library to find it again.",
		"favorite starred fav bookmark",
		true
	],
	[
		"Library",
		"bulk",
		"Remove projects",
		"In Projects, drag across projects or press Ctrl + A. Trash keeps feedback for restore. Originals stay in place.",
		"delete permanently multiple selection marquee restore",
		true
	],
	[
		"Library",
		"restore",
		"Restore from Trash",
		"Select a project in Trash and choose Restore. Older individual reviews can also be restored.",
		"undo deletion recover versions",
		true
	],
	[
		"Library",
		"storage",
		"Storage and cleanup",
		"Link originals by default. Set limits and preview inactive projects before scheduling cleanup.",
		"disk limit cache days automatic linked file SSD retention",
		true
	],
	[
		"Library",
		"protect",
		"Protect a version",
		"Protect a version in Details to keep its project out of cleanup.",
		"lock shield keep version retention details",
		true
	],
	[
		"Library",
		"layout",
		"Personalise the room",
		"Choose a gray accent in Settings. Tools start pinned. Show Undo and Redo from the three-dot tools menu.",
		"dark light gray theme appearance settings shortcut auto-hide sidebar",
		false
	],
	[
		"Playback",
		"seek",
		"Seek precisely",
		"Hover the timeline for a preview. Click to seek and use the arrow keys to step through frames.",
		"scrub frame timestamp keyboard player video seek",
		false
	],
	[
		"Playback",
		"speed",
		"Playback speed",
		"Use the speed buttons or Shift + comma and period. Shift + R resets to 1×.",
		"fast slow speed rate player keyboard",
		false
	],
	[
		"Playback",
		"loop",
		"Loop a range",
		"Press I at the start and O at the end, then turn on Loop to repeat the range.",
		"selection range time in out repeat",
		false
	],
	[
		"Playback",
		"audio",
		"Review audio",
		"Shift-drag on the waveform, then press C to comment on just that range.",
		"waveform sound audio mix dialogue selection time range",
		false
	],
	[
		"Playback",
		"focus",
		"Focus mode",
		"Press backslash for focus. Use Shift + T for theatre or F for fullscreen.",
		"cinema full screen theater player",
		false
	],
	[
		"Playback",
		"captions",
		"Captions",
		"On a video with subtitles, use the captions button to show or hide them.",
		"subtitles CC track captions",
		false
	],
	[
		"Playback",
		"scribe",
		"Offline Scribe",
		"Open Transcript and choose Scribe · Offline. Approve setup once if needed, then follow progress.",
		"transcribe local speech install transcript scribe progress",
		true
	],
	[
		"Playback",
		"api",
		"Cloud transcription",
		"Choose ElevenLabs API and a language. Generate sends audio to the provider and can incur charges.",
		"cloud ElevenLabs api provider Deepgram Gemini language key cost speech",
		true
	],
	[
		"Compare",
		"versions",
		"Find a version",
		"Step with the arrows beside the version. Click the number to search by name, status or revision.",
		"history changes previous search compare quick switch",
		false
	],
	[
		"Compare",
		"wipe",
		"Compare versions",
		"Click the split icon beside the version to compare. Step through A or B independently, or click a number to pick any revision.",
		"before after split target blink compare differences A B",
		false
	],
	[
		"Compare",
		"reference",
		"Use a reference",
		"Drag one image or video from your device or filmstrip onto the canvas. Local files stay in this tab without an upload or copy. On touch screens, tap Reference.",
		"compare source reference image video pair attachment",
		false
	],
	[
		"Compare",
		"navigation",
		"Next file",
		"Use the arrows beside the file count or choose a title from the asset menu.",
		"asset switch image video audio navigation filmstrip previous",
		false
	],
	[
		"Markup",
		"tool-groups",
		"More tools",
		"Hover or click the shape icon to choose Ellipse. Long-press on touch or use Down Arrow on a focused tool.",
		"rectangle ellipse polygon highlight group shape toolbar submenu keyboard",
		false
	],
	[
		"Markup",
		"brush",
		"Brush",
		"Select the pen and right-click the picture to change the tip. Tap once for a dot.",
		"dotted smooth stroke drawing pen pressure",
		false
	],
	[
		"Markup",
		"text",
		"Text",
		"Choose Label from the text menu, type directly on the picture and press Enter.",
		"write inline text type lettering style font",
		false
	],
	[
		"Markup",
		"line",
		"Lines",
		"Right-click with the arrow tool to switch to a dashed line.",
		"arrow shape dashed line style",
		false
	],
	[
		"Markup",
		"erase",
		"Erase and undo",
		"Use the stroke eraser to trim a line. Ctrl + Z restores the last change, including a discarded draft.",
		"eraser redo undo trim cut remove delete recover note comment",
		false
	],
	[
		"Feedback",
		"pins",
		"Pins and notes",
		"Place a pin on the picture. Press C, add the instruction and post the note.",
		"pin comment annotate feedback write send",
		false
	],
	[
		"Feedback",
		"file-path",
		"Link a local file",
		"Drop a file into a note or reply. Check the path before posting. The file stays where it is.",
		"attachment drag drop image sound audio video reference path paste local",
		true
	],
	[
		"Feedback",
		"older",
		"Earlier feedback",
		"In Notes, open filters and turn on All versions to find comments from an earlier cut.",
		"previous old version history comment filter",
		false
	],
	[
		"Feedback",
		"reply",
		"Reply and resolve",
		"Reply to the note, verify the fix, then mark it resolved. Use Resolved to reopen it.",
		"comments thread feedback review resolve answer",
		false
	],
	[
		"Feedback",
		"queue",
		"Review open notes",
		"Press Shift + ] to start the open-note queue. Use the arrows to move from note to note.",
		"previous next queue keyboard unresolved",
		false
	],
	[
		"Feedback",
		"decision",
		"Approve or reject",
		"Click the green check or red X on a card or in the header. Click it again to undo. Set other statuses in Details.",
		"status approval needs review rejected decision",
		false
	],
	[
		"Feedback",
		"copy-link",
		"Copy a view link",
		"Choose the frame, then copy the view link. It opens the same view for people with access.",
		"time link share copy view url collaboration",
		false
	],
	[
		"Library",
		"open-original",
		"Open original",
		"Choose Open original in a project to link your export. Shift-click for snapshot options. Give each revision a separate filename.",
		"source link in place file read only picker import new media",
		true
	],
	[
		"Library",
		"find-originals",
		"Match existing snapshots",
		"Open project storage and choose Find originals. Link exact matches and check playback before freeing recovery copies.",
		"reclaim disk space duplicate storage convert backup restore originals",
		true
	]
].map(([topic, id, name, hint, keywords, owner]) => ({
	topic,
	id,
	name,
	hint,
	keywords,
	owner
}));
/** @param {boolean} owner */
function videoGuide(owner) {
	return lessons.filter((item) => owner || !item.owner);
}
/** @param {typeof lessons[number]} item @param {string} query @param {string} topic */
function matchLesson(item, query, topic) {
	if (topic && item.topic !== topic) return false;
	const text = [
		item.topic,
		item.name,
		item.hint,
		item.keywords
	].join(" ").toLowerCase();
	return query.toLowerCase().trim().split(/\s+/).every((part) => text.includes(part));
}
/** @param {number} n */
function lessonTime(n) {
	return Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
}
// node_modules/@lucide/svelte/dist/icons/skip-back.svelte
var __iconData$1 = {
	"name": "skip-back",
	"size": 24,
	"node": [["path", { "d": "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z" }], ["path", { "d": "M3 20V4" }]]
};
__iconData$1.node;
function Skip_back($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/skip-forward.svelte
var __iconData = {
	"name": "skip-forward",
	"size": 24,
	"node": [["path", { "d": "M21 4v16" }], ["path", { "d": "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" }]]
};
__iconData.node;
function Skip_forward($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/app/HelpCenter.svelte
function HelpCenter($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { owner, version } = $$props;
		const clips = derived(() => videoGuide(owner));
		const total = derived(() => clips().length * 6);
		let query = "";
		let topic = "";
		const subjects = derived(() => [...new Set(clips().map((item) => item.topic))]);
		const options = derived(() => [["", "All topics"], ...subjects().map((s) => [s, s])]);
		const matches = derived(() => clips().map((item, i) => ({
			item,
			i
		})).filter(({ item }) => matchLesson(item, query, topic)));
		function reset() {
			query = topic = "";
		}
		const stepsPerSecond = derived(() => guideSteps(total()));
		let index = 0;
		let clip = derived(() => clips()[index]);
		let position = 0;
		let video = null;
		let player;
		let playing = false;
		let failed = false;
		let expandable = false;
		let request = 0;
		async function fullscreen() {
			try {
				await player.requestFullscreen();
			} catch {
				expandable = false;
			}
		}
		async function play() {
			try {
				await video.play();
			} catch {}
		}
		async function seek(n, resume) {
			++request;
			const target = Math.min(clips().length - 1, Math.floor(n / 6));
			position = n;
			index = target;
			failed = playing = false;
			await /* @__PURE__ */ tick();
		}
		function toggle() {
			if (failed || position >= total()) seek(failed ? index * 6 : 0, true);
			else if (video.paused) play();
			else video.pause();
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="heading svelte-j9k1e2"><h2 class="svelte-j9k1e2">Video guide</h2> <span class="svelte-j9k1e2">${escape_html(clips().length)} lessons · v${escape_html(version)}</span> `);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			ReleaseNotice($$renderer, { history: true });
			$$renderer.push(`<!----> <div class="player svelte-j9k1e2"><div class="screen svelte-j9k1e2"><!---->`);
			$$renderer.push(`<video${attr("src", "/help/" + clip().id + ".webm")} muted="" playsinline="" preload="metadata"${attr("aria-label", clip().hint)} class="svelte-j9k1e2"></video>`);
			$$renderer.push(`<!----> `);
			if (failed) {
				$$renderer.push(`<!--[0--><div class="failure svelte-j9k1e2"><p>${escape_html(clip().hint)}</p> `);
				Button($$renderer, {
					variant: "secondary",
					size: "sm",
					onclick: toggle,
					children: ($$renderer) => {
						Rotate_ccw($$renderer, {});
						$$renderer.push(`<!---->Retry video`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!----></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="controls svelte-j9k1e2">`);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon skip",
				disabled: !index,
				"aria-label": "Previous lesson",
				onclick: () => seek((index - 1) * 6, true),
				children: ($$renderer) => {
					Skip_back($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon",
				onclick: toggle,
				"aria-label": failed ? "Retry video" : position >= total() ? "Replay videos" : playing ? "Pause" : "Play",
				children: ($$renderer) => {
					if (failed || position >= total()) {
						$$renderer.push("<!--[0-->");
						Rotate_ccw($$renderer, {});
					} else if (playing) {
						$$renderer.push("<!--[1-->");
						Pause($$renderer, {});
					} else {
						$$renderer.push("<!--[-1-->");
						Play($$renderer, {});
					}
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Button($$renderer, {
				size: "room",
				variant: "ghost",
				class: "icon skip",
				disabled: index === clips().length - 1,
				"aria-label": "Next lesson",
				onclick: () => seek((index + 1) * 6, true),
				children: ($$renderer) => {
					Skip_forward($$renderer, {});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			Range($$renderer, {
				compact: true,
				label: "Video progress",
				max: total() * stepsPerSecond(),
				value: Math.round(position * stepsPerSecond()),
				format: (step) => lessonTime(step / stepsPerSecond()),
				oninput: (step) => seek(step / stepsPerSecond(), !video.paused)
			});
			$$renderer.push(`<!----> <span class="mono">${escape_html(lessonTime(position))} / ${escape_html(lessonTime(total()))}</span> `);
			if (expandable) {
				$$renderer.push("<!--[0-->");
				Button($$renderer, {
					size: "room",
					variant: "ghost",
					class: "icon",
					onclick: fullscreen,
					"aria-label": "Fullscreen",
					children: ($$renderer) => {
						$$renderer.push("<!--[-1-->");
						Maximize($$renderer, {});
						$$renderer.push(`<!--]-->`);
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div></div> <div class="caption svelte-j9k1e2"><strong class="svelte-j9k1e2">${escape_html(clip().name)}</strong> <span class="svelte-j9k1e2">${escape_html(clip().hint)}</span></div> <div class="filter svelte-j9k1e2"><div class="find svelte-j9k1e2">`);
			Search($$renderer, { size: 16 });
			$$renderer.push(`<!----> `);
			Input($$renderer, {
				type: "search",
				class: "guide-search",
				"aria-label": "Search videos",
				placeholder: "Search videos",
				oninput: () => {},
				get value() {
					return query;
				},
				set value($$value) {
					query = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> `);
			Choice($$renderer, {
				label: "Filter videos",
				options: options(),
				get value() {
					return topic;
				},
				set value($$value) {
					topic = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----></div> <div role="group" aria-label="Videos" class="clips svelte-j9k1e2">`);
			const each_array = ensure_array_like(matches());
			if (each_array.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let { item, i } = each_array[$$index];
					Button($$renderer, {
						size: "room",
						variant: "ghost",
						class: "chapter",
						"aria-pressed": i === index,
						title: item.hint,
						onclick: () => seek(i * 6, true),
						children: ($$renderer) => {
							$$renderer.push(`<span class="number svelte-j9k1e2">`);
							if (i === index) {
								$$renderer.push("<!--[0-->");
								Audio_lines($$renderer, { size: 16 });
							} else $$renderer.push(`<!--[-1-->${escape_html(String(i + 1).padStart(2, "0"))}`);
							$$renderer.push(`<!--]--></span> <span class="section svelte-j9k1e2"><small class="svelte-j9k1e2">${escape_html(item.topic)}</small>${escape_html(item.name)}</span>`);
						},
						$$slots: { default: true }
					});
				}
			} else {
				$$renderer.push("<!--[!-->");
				Button($$renderer, {
					size: "room",
					variant: "ghost",
					class: "empty",
					onclick: reset,
					children: ($$renderer) => {
						X($$renderer, {});
						$$renderer.push(`<!---->Clear filters`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!---->`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
export { HelpCenter as t };

