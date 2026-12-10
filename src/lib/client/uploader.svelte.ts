import { toast } from 'svelte-sonner';
import { isVideo, uploadFile } from './util';
import type { Job } from '#lib/components/app/Uploads.svelte';

let seq = 0;
/** Upload queue with progress for one project. */
export function createUploader(pid: () => string) {
	const jobs = $state<Job[]>([]);
	async function add(files: FileList | File[], asset: string | null = null, done?: (r: { asset: string; v: number }) => void) {
		for (const f of Array.from(files)) {
			if (!isVideo(f)) {
				toast.error(`${f.name}: use mp4, mov, webm or m4v`);
				continue;
			}
			const job: Job = { id: ++seq, name: f.name, p: 0, version: !!asset };
			jobs.push(job);
			const live = jobs[jobs.length - 1];
			try {
				const r = await uploadFile(pid(), f, asset, (p) => (live.p = p));
				toast.success(asset ? `Added version ${r.v}` : `Uploaded ${f.name}`);
				done?.(r);
			} catch (e) {
				toast.error((e as Error).message);
			} finally {
				jobs.splice(jobs.findIndex((j) => j.id === job.id), 1);
			}
		}
	}
	return { jobs, add };
}
