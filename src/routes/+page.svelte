<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import Library from '#lib/components/app/Library.svelte';
	import { subscribe } from '#lib/client/state.svelte.js';
	let { data } = $props();
	$effect(() => subscribe(null, () => invalidateAll()));
</script>

<Library owner={data.role === 'owner'} projects={data.projects} />
