/** App-wide client state: breadcrumbs. */
export const app = $state({
	crumbs: [] as { label: string; href?: string }[]
});

/** Name on comments written in the browser (the AI signs its own). */
export const REVIEWER = 'Reviewer';

/** Live updates: the server pushes the whole project whenever anyone (browser, CLI, MCP) changes it. */
export function subscribe(pid: string | null, onChange: (data: any) => void) {
	const es = new EventSource(pid ? `/api/events?project=${encodeURIComponent(pid)}` : '/api/events');
	es.addEventListener('change', (e) => onChange(JSON.parse((e as MessageEvent).data)));
	return () => es.close();
}
