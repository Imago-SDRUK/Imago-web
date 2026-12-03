<script lang="ts">
	import { createPlaygroundRequest } from '$lib/remotes/playground/create.remote'
	import { notify } from '$lib/stores/notify.js'
	import {
		BaseSection,
		Button,
		Input,
		Notice,
		Paragraph,
		Subtitle,
		CardButton,
		Icon,
	} from '@imago/ui'
	import { productGetOptions } from '$lib/remotes/products/read.remote.js'
	import { goto } from '$app/navigation'
	import { resolve } from '$app/paths'

	let { data } = $props()
	const products = $derived(data.products)

	let selected = $state('')
	const product = $derived(products.items.find((product) => product.id === selected))

	let year = $state('')
	let version = $state('')
	let option_values = $state<string[]>([])
	// stops a double-click from sending the request (and starting a pipeline run) twice
	let submitting = $state(false)

	// v1.0 only exists for 2024, so picking it narrows the years on offer
	const year_options = $derived(
		version === '1.0' ? (product?.years ?? []).filter((y) => y === 2024) : (product?.years ?? [])
	)

	// temporary, to show the team three looks for the options panel: clicking its title cycles
	// default -> no tray background -> no tray background or border -> default. Remove once a look is picked.
	let panel_look = $state(0)

	// Geographies first, then Format, then any other group in its original order
	const OPTION_GROUP_ORDER = ['Geographies', 'Format']
	const option_groups = $derived(
		selected
			? [...(await productGetOptions({ id: selected }))].sort(
					(a, b) => optionGroupRank(String(a.group)) - optionGroupRank(String(b.group))
				)
			: []
	)

	$effect(() => {
		selected
		year = ''
		version = ''
		option_values = []
	})

	function setOption(index: number, value: string) {
		const next = [...option_values]
		next[index] = value
		option_values = next
	}

	function setVersion(value: string) {
		version = value
		// drop a year the new version doesn't come in
		if (year && !year_options.some((y) => String(y) === year)) year = ''
	}

	function optionGroupRank(group: string) {
		const index = OPTION_GROUP_ORDER.indexOf(group)
		return index === -1 ? OPTION_GROUP_ORDER.length : index
	}

	function reset() {
		selected = ''
		year = ''
		version = ''
		option_values = []
	}

	function cyclePanelLook() {
		panel_look = (panel_look + 1) % 3
	}
</script>

<BaseSection>
	<div class="form-header">
		<Subtitle size="lg" weight={500}>Playground</Subtitle>
		<!-- labels the card fieldset below via aria-labelledby -->
		<p class="playground-legend" id="data-product-legend">Select a data product..</p>
	</div>
	<form
		class="playground-section"
		{...createPlaygroundRequest.enhance(async ({ submit, result }) => {
			if (submitting) return
			submitting = true
			try {
				const valid = await submit()
				if (valid) {
					notify.send({ message: result?.message })
					goto(resolve(`/playground/requests`))
				}
			} finally {
				submitting = false
			}
		})}
	>
		{#each createPlaygroundRequest.fields.allIssues() as issue}
			<Notice level="negative">
				<Paragraph>{issue.message}</Paragraph>
			</Notice>
		{/each}
		<div class="playground-columns">
			<fieldset class="tray playground-card-fieldset" aria-labelledby="data-product-legend">
				{#each createPlaygroundRequest.fields.data_product.issues() as issue}
					<Notice level="negative">
						<Paragraph>{issue.message}</Paragraph>
					</Notice>
				{/each}
				{#each products.items as product}
					<input
						type="radio"
						value={product.id}
						name="data_product"
						bind:group={selected}
						id={product.id}
						hidden
					/>
					<label for={product.id}>
						<CardButton
							border
							rounded
							shadow
							border_size="thick"
							style="padded"
							hover="option"
							selected={selected === product.id}
						>
							<div class="playground-card">
								<div class="playground-card-header">
									<h4 class="playground-card-eyebrow">{product.name}</h4>
									<Subtitle size="md" weight={600}>{product.long_name}</Subtitle>
								</div>
								<Paragraph size="2xl" family="subtitle" weight={400}
									>{product.description}</Paragraph
								>
							</div>
						</CardButton>
					</label>
				{/each}
			</fieldset>
			{#if product}
				<div class="tray" class:no-background={panel_look >= 1}>
					{#key selected}
						<div class="options-panel" class:no-border={panel_look === 2}>
							<div class="playground-card-header">
								<h4 class="playground-card-eyebrow">{product.name}</h4>
								<Subtitle size="md" weight={600}>
									<button type="button" class="look-toggle" onclick={cyclePanelLook}
										>{product.long_name}</button
									>
								</Subtitle>
							</div>
							<Paragraph family="subtitle" weight={400}>{product.description}</Paragraph>
							{#if product.versions}
								<Input label="Version">
									{#snippet message()}
										{#each createPlaygroundRequest.fields.version.issues() as issue}
											<Notice level="negative">
												<Paragraph>{issue.message}</Paragraph>
											</Notice>
										{/each}
									{/snippet}
									<div class="pill-group">
										<input {...createPlaygroundRequest.fields.version.as('hidden', version)} />
										{#each product.versions as v}
											<Button
												style="base"
												type="button"
												active={version === v}
												onclick={() => setVersion(v)}>{v}</Button
											>
										{/each}
									</div>
								</Input>
							{/if}
							{#if product.years}
								<Input label="Year">
									{#snippet message()}
										{#each createPlaygroundRequest.fields.year.issues() as issue}
											<Notice level="negative">
												<Paragraph>{issue.message}</Paragraph>
											</Notice>
										{/each}
									{/snippet}
									<div class="pill-group">
										<input {...createPlaygroundRequest.fields.year.as('hidden', year)} />
										{#each year_options as y}
											<Button
												style="base"
												type="button"
												active={year === String(y)}
												onclick={() => (year = String(y))}>{y}</Button
											>
										{/each}
									</div>
								</Input>
							{/if}
							{#each option_groups as option_group, index}
								<Input label={String(option_group.group)}>
									{#snippet message()}
										{#each createPlaygroundRequest.fields.options[index].issues() as issue}
											<Notice level="negative">
												<Paragraph>{issue.message}</Paragraph>
											</Notice>
										{/each}
									{/snippet}
									<div class="pill-group">
										<input
											{...createPlaygroundRequest.fields.options[index].as(
												'hidden',
												option_values[index] ?? ''
											)}
										/>
										{#each option_group.options as option}
											{@const value = option.id ?? option.value ?? ''}
											<Button
												style="base"
												type="button"
												active={option_values[index] === value}
												onclick={() => setOption(index, value)}>{option.name ?? ''}</Button
											>
										{/each}
									</div>
								</Input>
							{/each}
							<div class="buttons">
								<Button style="base" type="button" onclick={reset}>Reset</Button>
								<Button style="alt" type="submit" disabled={submitting}
									>{#snippet leftCol()}
										<span>{submitting ? 'Requesting...' : 'Request'}</span>
									{/snippet}
									{#snippet rightCol()}
										{#if submitting}
											<span class="spinner" aria-hidden="true"></span>
										{:else}
											<Icon icon={{ icon: 'arrow-narrow-right', set: 'tabler' }}></Icon>
										{/if}
									{/snippet}
								</Button>
							</div>
						</div>
					{/key}
				</div>
			{/if}
		</div>
	</form>

	<!-- <div class="right">
			<img src="/images/terrain_3.svg" alt="" />
		</div> -->
</BaseSection>

<style>
	.form-header {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		/* the section and nav paddings above are shared with other pages, so the title is pulled up from here */
		margin-top: -1rem;
		margin-bottom: 1rem;
	}
	.playground-section {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	/* subtext: same size as the ui Paragraph 'md', in the muted text colour */
	.playground-legend {
		margin: 0;
		font-size: clamp(0.875rem, 0.842rem + 0.167vw, 0.975rem);
		font-family: var(--subtitle);
		font-weight: 400;
		color: var(--text-muted);
	}
	.playground-columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		/* each tray only as tall as its own content */
		align-items: start;
		gap: 22px;
	}
	/* dark backdrop around each column */
	.tray {
		--tray-padding: 15px;
		/* shared by the product cards and the options panel */
		--tray-inner-radius: var(--radius-xl);
		--tray-inner-padding-x: 1rem;
		padding: var(--tray-padding);
		border-radius: 9px;
		background-color: var(--background-muted);
	}
	/* the product cards come from @imago/ui, so their radius and padding are overridden from here */
	.playground-card-fieldset label :global(.card) {
		padding: 2rem var(--tray-inner-padding-x);
		border-radius: var(--tray-inner-radius);
	}
	.playground-card-fieldset {
		/* reset default fieldset styles (padding comes from .tray) */
		border: none;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.playground-card {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.playground-card-header {
		display: flex;
		flex-direction: column;
	}
	.playground-card-eyebrow {
		font-size: clamp(0.75rem, 0.7rem + 0.5vw, 0.875rem);
		font-family: var(--title);
		font-weight: 400;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--text);
	}
	/* same outline as the product cards, so both trays read the same */
	.options-panel {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.5rem var(--tray-inner-padding-x);
		border: 2px solid var(--border-accent);
		border-radius: var(--tray-inner-radius);
	}
	/* temporary look toggle, see panel_look */
	.tray.no-background {
		background-color: transparent;
	}
	.options-panel.no-border {
		/* transparent rather than none, so the content doesn't shift by the border's width */
		border-color: transparent;
	}
	/* the panel title doubles as the toggle, so the button keeps the title's look */
	.look-toggle {
		font: inherit;
		color: inherit;
		background: none;
		border: 0;
		padding: 0;
		margin: 0;
		text-align: inherit;
		cursor: pointer;
		/* quick repeated clicks shouldn't highlight the text */
		user-select: none;
	}
	.pill-group {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	img {
		object-fit: cover;
		height: 100%;
		width: 100%;
	}
	/* faint rule so the actions don't read as another row of options */
	.buttons {
		display: flex;
		gap: 0.5rem;
		margin-top: 1.25rem;
		padding-top: 1rem;
		border-top: 1px solid color-mix(in oklab, var(--text) 12%, transparent);
	}
	/* takes the arrow's place while a request is being sent */
	.spinner {
		width: 0.9rem;
		height: 0.9rem;
		border: 2px solid currentColor;
		border-right-color: transparent;
		border-radius: 50%;
		display: inline-block;
		animation: spin 0.6s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
