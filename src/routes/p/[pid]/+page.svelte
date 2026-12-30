<script lang="ts">
	import { goto } from '$app/navigation';
	import Library from '#lib/components/app/Library.svelte';
	import { watchProject } from '#lib/client/state.svelte.js';
	import type { Project } from '#lib/types.js';
	let { data } = $props();
	let project = $state.raw<Project>();
	$effect(() => {
		project = data.project;
		return watchProject(
			data.project.id,
			'',
			() => project || data.project,
			(p) => {
				if (p) project = p;
				else void goto('/');
			}
		);
	});
</script>

<Library owner={data.role === 'owner'} directory={data.directory} project={project?.id === data.project.id ? project! : data.project} />
