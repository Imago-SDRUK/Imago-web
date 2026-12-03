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

	const year_options = $derived(yearsFor(product, version))

	// heights of both columns, so the product list can glide to the middle of the options panel
	let tray_height = $state(0)
	let panel_height = $state(0)
	const tray_offset = $derived(product ? Math.max(0, (panel_height - tray_height) / 2) : 0)

	// Geographies first, then Format, then any other group in its original order
	const OPTION_GROUP_ORDER = ['Geographies', 'Format']
	const option_groups = $derived(
		selected
			? [...(await productGetOptions({ id: selected }))].sort(
					(a, b) => optionGroupRank(String(a.group)) - optionGroupRank(String(b.group))
				)
			: []
	)

	// v1.0 only exists for 2024
	function yearsFor(p: typeof product, v: string) {
		const years = p?.years ?? []
		return v === '1.0' ? years.filter((y) => y === 2024) : years
	}

	function latestYear(years: number[]) {
		return years.length ? String(Math.max(...years)) : ''
	}

	// a newly picked product starts on v2.0 (or its newest version) and the latest year that version has
	function pickProduct(p: NonNullable<typeof product>) {
		version = p.versions?.includes('2.0') ? '2.0' : (p.versions?.at(-1) ?? '')
		year = latestYear(yearsFor(p, version))
		option_values = []
	}

	function setOption(index: number, value: string) {
		const next = [...option_values]
		next[index] = value
		option_values = next
	}

	function setVersion(value: string) {
		version = value
		// keep the year if the new version has it, otherwise move to the latest one it does
		if (!year_options.some((y) => String(y) === year)) year = latestYear(year_options)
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
</script>

<BaseSection>
	<!-- hidden for now. To bring it back, uncomment this and .form-header / .playground-legend in the
	     styles, and switch the fieldset below back to aria-labelledby="data-product-legend"
	<div class="form-header">
		<Subtitle size="lg" weight={500}>Playground</Subtitle>
		<p class="playground-legend" id="data-product-legend">Select a data product..</p>
	</div>
	-->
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
			<fieldset
				class="tray playground-card-fieldset"
				aria-label="Select a data product"
				bind:offsetHeight={tray_height}
				style:transform="translateY({tray_offset}px)"
			>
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
						onchange={() => pickProduct(product)}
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
				{#key selected}
					<div class="options-panel" bind:offsetHeight={panel_height}>
						<div class="playground-card-intro">
							<div class="playground-card-header">
								<h4 class="playground-card-eyebrow">{product.name}</h4>
								<Subtitle size="md" weight={600}>{product.long_name}</Subtitle>
							</div>
							<Paragraph family="subtitle" weight={400}>{product.description}</Paragraph>
						</div>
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
			{/if}
		</div>
	</form>

	<!-- <div class="right">
			<img src="/images/terrain_3.svg" alt="" />
		</div> -->
</BaseSection>

<style>
	/* the title and subtext are hidden for now, see the markup
	.form-header {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		margin-bottom: 1rem;
	}
	.playground-legend {
		margin: 0;
		font-size: clamp(0.875rem, 0.842rem + 0.167vw, 0.975rem);
		font-family: var(--subtitle);
		font-weight: 400;
		color: var(--text-muted);
	}
	*/
	.playground-section {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.playground-columns {
		/* shared by the product cards and the options panel */
		--tray-padding: 15px;
		--tray-radius: 9px;
		--tray-inner-radius: var(--radius-xl);
		--tray-inner-padding-x: 1rem;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		/* each column only as tall as its own content */
		align-items: start;
		gap: 22px;
	}
	/* dark backdrop behind the product cards */
	.tray {
		padding: var(--tray-padding);
		border-radius: var(--tray-radius);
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
		/* glides to the middle of the options panel once that's open, see tray_offset */
		transition: transform 0.5s cubic-bezier(0.33, 1, 0.68, 1);
	}
	@media (prefers-reduced-motion: reduce) {
		.playground-card-fieldset {
			transition: none;
		}
	}
	/* name, long name and description, with no gap so the description sits right under the long name */
	.playground-card,
	.playground-card-intro {
		display: flex;
		flex-direction: column;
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
	/* sits where a backdrop would, so its edge lines up with the cards' backdrop on the left */
	.options-panel {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.5rem var(--tray-inner-padding-x);
		border: 2px solid var(--border-accent);
		border-radius: var(--tray-radius);
	}
	.options-panel :global(.input-label) {
		font-weight: 700;
	}
	.pill-group {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	/* a plain 1px border on the picked option instead of the ui Button's offset outline
	   (still shown for keyboard focus) */
	.pill-group :global(.btn[data-style='base'].active:not(:focus-visible)) {
		outline: none;
		border-color: var(--quarternary);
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
