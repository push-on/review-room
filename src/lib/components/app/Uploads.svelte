<script lang="ts" module>
	export type Job = { id: number; name: string; p: number; version: boolean };
</script>

<script lang="ts">
	import { Progress } from '#lib/components/ui/progress/index.js';
	let { jobs }: { jobs: Job[] } = $props();
</script>

{#if jobs.length}
	<div class="grid gap-3 rounded-lg border p-3">
		{#each jobs as j (j.id)}
			<div class="grid gap-1.5">
				<div class="flex text-sm">
					<span class="truncate">{j.name}{j.version ? ' (new version)' : ''}</span><span class="flex-1"></span>
					<span class="text-muted-foreground">{j.p < 1 ? Math.round(j.p * 100) + '%' : 'processing...'}</span>
				</div>
				<Progress value={Math.round(j.p * 100)} max={100} />
			</div>
		{/each}
	</div>
{/if}
