<script lang="ts">
	let { children } = $props()
</script>

<div class="page">
	<div class="content">
		{@render children()}
	</div>
</div>
