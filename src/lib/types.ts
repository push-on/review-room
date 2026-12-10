export type Status = '' | 'needs-review' | 'in-progress' | 'changes' | 'approved';
export type Tool = 'pen' | 'arrow' | 'rect' | 'ellipse';
export type Shape = { tool: Tool; c: string; w?: number; pts: [number, number][] };
export type Pin = { x: number; y: number; note: string };
export type Reply = { id: string; author: string; text: string; created: string };
export type Comment = {
	id: string; asset: string; v: number; t: number; x: number | null; y: number | null; pins?: Pin[]; draw: Shape[];
	text: string; author: string; status: 'open' | 'resolved'; created: string; edited?: string; replies: Reply[];
};
export type Version = { n: number; file: string; name: string; created: string; size: number; status: Status; w?: number; h?: number; dur?: number; fps?: number; poster?: string };
export type Asset = { id: string; title: string; created: string; fps?: number; versions: Version[] };
export type Project = { id: string; title: string; created: string; updated: string; rev: number; assets: Asset[]; comments: Comment[] };
export type Summary = { id: string; title: string; updated: string; assets: number; open: number; poster: string | null };
export type Role = 'owner' | 'guest';

export const pinsOf = (c: Comment): Pin[] => (c.pins?.length ? c.pins : c.x !== null ? [{ x: c.x, y: c.y!, note: '' }] : []);
export const pinLabel = (n: number, i: number, count: number) => (count > 1 ? `${n}${String.fromCharCode(97 + i)}` : String(n));
