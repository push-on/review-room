import type { Mode } from '#lib/types.js';
import Cursor from '#lib/components/app/SelectGlyph.svelte';
import Hand from 'phosphor-svelte/lib/HandIcon';
import Zoom from 'phosphor-svelte/lib/MagnifyingGlassPlusIcon';
import Minus from 'phosphor-svelte/lib/MagnifyingGlassMinusIcon';
import Pin from 'phosphor-svelte/lib/MapPinIcon';
import Text from 'phosphor-svelte/lib/TextTIcon';
import Pen from 'phosphor-svelte/lib/PencilSimpleIcon';
import Marker from 'phosphor-svelte/lib/HighlighterIcon';
import Arrow from '#lib/components/app/ArrowGlyph.svelte';
import Line from 'phosphor-svelte/lib/LineSegmentIcon';
import Rectangle from 'phosphor-svelte/lib/SquareIcon';
import Ellipse from 'phosphor-svelte/lib/CircleIcon';
import Polygon from 'phosphor-svelte/lib/PentagonIcon';
import Eraser from 'phosphor-svelte/lib/EraserIcon';
import Scissors from 'phosphor-svelte/lib/ScissorsIcon';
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
