import type { Review } from './review.svelte.js';
import { toast } from './notices.js';

const type = 'application/x-review-room-reference';

export function dragReference(event: DragEvent, project: string, key: string) {
	const data = event.dataTransfer;
	if (!data) return;
	data.effectAllowed = 'link';
	data.setData(type, project + '/' + key);
}

export function referenceDrop(node: HTMLElement, r: Review) {
	const controller = new AbortController();
	const opts = { signal: controller.signal };
	const clear = () => delete node.dataset.referenceDrop;
	function handle(event: DragEvent) {
		const data = event.dataTransfer;
		if (!data || !(data.types.includes(type) || data.types.includes('Files'))) return;
		event.preventDefault();
		event.stopPropagation();
		const blocked = r.audio || r.comparing || r.mark.active || r.mark.saving || r.unavailable;
		if (event.type !== 'drop') {
			data.dropEffect = blocked ? 'none' : ['copy', 'copyMove'].includes(data.effectAllowed) ? 'copy' : 'link';
			if (!blocked) node.dataset.referenceDrop = '';
			else clear();
			return;
		}
		clear();
		if (blocked) return;
		if (data.types.includes(type)) {
			const key = data.getData(type);
			const source = r.availableReferences.find(item => r.pid + '/' + item.key === key);
			if (source) r.setReference(source);
			else toast.error('Choose another image or video in this project.');
		} else if (data.files.length === 1) {
			r.openLocalReference(data.files[0]);
		} else toast.error('Drop one image or video at a time.');
	}
	node.addEventListener('dragenter', handle, opts);
	node.addEventListener('dragover', handle, opts);
	node.addEventListener('drop', handle, opts);
	node.addEventListener('dragleave', event => {
		if (!(event.relatedTarget instanceof Node && node.contains(event.relatedTarget))) clear();
	}, opts);
	window.addEventListener('dragend', clear, opts);
	window.addEventListener('blur', clear, opts);
	return { destroy: () => controller.abort() };
}
