import { readDrop } from '#lib/local-paths.js';

export type FileDrop = ReturnType<typeof readDrop>;
type Receiver = (data: FileDrop) => void;

// Consume the transfer synchronously. The browser protects its contents after
// the drop handler returns, including while a reply confirmation is open.
export function localDrop(node: HTMLElement, receive: Receiver | undefined) {
	const abort = new AbortController();
	const options = { signal: abort.signal };
	const clear = () => { delete node.dataset.localDrop; };
	const over = (e: DragEvent) => {
		const data = e.dataTransfer;
		if (!data || !Array.from(data.types).some(type => type === 'Files' || type === 'text/uri-list')) return;
		e.preventDefault();
		e.stopPropagation();
		if (receive) node.dataset.localDrop = 'true';
		data.dropEffect = !receive ? 'none' :
			['copy', 'copyMove'].includes(data.effectAllowed) ? 'copy' : 'link';
	};
	function accept(e: DragEvent | ClipboardEvent, data: DataTransfer | null) {
		clear();
		if (!data || e.defaultPrevented) return;
		const input = readDrop(data);
		if (!input.files.length && !input.paths.length) return;
		if (!receive && !input.files.length && e.type === 'paste') return;
		e.preventDefault();
		e.stopPropagation();
		receive?.(input);
	}
	node.addEventListener('dragenter', over, options);
	node.addEventListener('dragover', over, options);
	node.addEventListener('dragleave', (e) => {
		if (!(e.relatedTarget instanceof Node) || !node.contains(e.relatedTarget)) clear();
	}, options);
	node.addEventListener('drop', (e) => accept(e, e.dataTransfer), options);
	node.addEventListener('paste', (e) => {
		if ((e.target as Element).matches('#comment-draft, #reply')) accept(e, e.clipboardData);
	}, options);
	return {
		update(next: Receiver | undefined) { receive = next; },
		destroy() { clear(); abort.abort(); }
	};
}
