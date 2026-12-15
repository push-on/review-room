import type { Mode } from '#lib/types.js';
import Cursor from '@lucide/svelte/icons/mouse-pointer-2';
import Hand from '@lucide/svelte/icons/hand';
import Zoom from '@lucide/svelte/icons/zoom-in';
import Minus from '@lucide/svelte/icons/zoom-out';
import Pin from '@lucide/svelte/icons/map-pin';
import Text from '@lucide/svelte/icons/type';
import Pen from '@lucide/svelte/icons/pencil';
import Marker from '@lucide/svelte/icons/highlighter';
import Arrow from '@lucide/svelte/icons/move-up-right';
import Line from '@lucide/svelte/icons/slash';
import Rectangle from '@lucide/svelte/icons/square';
import Ellipse from '@lucide/svelte/icons/circle';
import Polygon from '@lucide/svelte/icons/pentagon';
import Eraser from '@lucide/svelte/icons/eraser';
import Scissors from '@lucide/svelte/icons/scissors';
export const symbols = {
	select: Cursor,
	hand: Hand,
	zoom: Zoom,
	pin: Pin,
	text: Text,
	pen: Pen,
	highlight: Marker,
	arrow: Arrow,
	line: Line,
	rect: Rectangle,
	ellipse: Ellipse,
	polygon: Polygon,
	eraser: Eraser,
	trim: Scissors
};
export const tools = Object.keys(symbols) as Mode[];

export function navigationIcon(icon: 'hand' | 'zoom-in' | 'zoom-out') {
	return icon === 'hand' ? Hand : icon === 'zoom-in' ? Zoom : Minus;
}
