<script lang="ts">
	import { page } from '$app/state';
	import Workspace from '#lib/components/review/Workspace.svelte';
	let { data } = $props();
</script>

{#key data.project.id + '/' + data.aid + page.url.search}
	<Workspace
		project={data.project}
		aid={data.aid}
		owner={data.role === 'owner'}
		query={new URLSearchParams((page.shallow?.url ?? page.url).search)}
	/>
{/key}
