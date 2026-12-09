<script lang="ts">
	import { Icon, PlayerLottie } from '@imago/ui'
	import type { PageData } from './$types'

	let { data }: { data: PageData } = $props()
	const products = [
		{
			slug: 'spf',
			name: 'SPF',
			title: 'Sun Probability Framework',
			description: 'Explore sunlight exposure and cloud probability across the UK.'
		},
		{
			slug: 'clive',
			name: 'CliVE',
			title: 'Climate and Local Vulnerability Exposure',
			description: 'Access time series for four different UK hazards.'
		},
		{
			slug: 'rgb',
			name: 'RGB',
			title: 'Resources in Green and Built environments',
			description: 'Browse a national view of vegetation coverage at small-area level in 2024.'
		},
		{
			slug: 'exhale',
			name: 'EXHALE',
			title: 'Air pollution exposure indicators',
			description: 'Discover our static (census-year and longitudinal) and dynamic exposure indicators.'
		},
		{
			slug: 'embeddings',
			name: 'Embeddings',
			title: 'Small-area level Google satellite embeddings',
			description: 'Dive into our UK satellite embeddings accessible at small-area level.'
		}
	]

	const latestDatasets = $derived(data.datasets.items.slice(0, 5))

	const filterLink = (key: string, value: string) =>
		`/datasets?${new URLSearchParams({ [key]: value })}`

	const formats = (resources: unknown) => {
		if (!Array.isArray(resources)) return ''

		const unique = new Map<string, string>()
		for (const resource of resources) {
			for (const part of String(resource?.format ?? '').split(/\s+[.·]\s+/)) {
				const format = part.trim()
				if (!format) continue
				const key = format.toLowerCase()
				if (!unique.has(key)) unique.set(key, key === 'geopackage' ? 'GeoPackage' : key === 'csv' ? 'CSV' : format)
			}
		}
		return [...unique.entries()].sort(([a], [b]) => {
			const rank = (key: string) => key === 'geopackage' ? 0 : key === 'csv' ? 1 : 2
			return rank(a) - rank(b) || a.localeCompare(b)
		}).map(([, value]) => value).join(' · ')
	}

	const collection = (groups: unknown) => {
		if (!Array.isArray(groups)) return ''

		return groups
			.map((group) =>
				typeof group === 'string'
					? group
					: String(group.display_name ?? group.title ?? group.name ?? '')
			)
			.filter(Boolean)
			.join(', ')
	}
</script>

<svelte:head>
	<title>Data Catalogue | Imago</title>
	<meta
		name="description"
		content="Explore Imago data products and browse environmental and satellite-derived datasets for your research."
	/>
</svelte:head>

<div class="catalogue-landing">
	<section class="catalogue-hero">
		<div class="hero-artwork">
			<div class="terrain-artwork">
				<img src="/images/terrain_1.png" alt="" />
			</div>
			<div class="lottie-artwork">
				<PlayerLottie play src="/lottie/city/data.json" width="100%" />
			</div>
		</div>

		<div class="page-width hero-content">
			<header class="hero-heading">
				<h1>Imago Data Catalogue</h1>

				<p>
					Access our ever-growing collection of environmental and satellite-derived datasets to <br
						class="desktop-break"
					/> help you solve pressing challenges in wellbeing, prosperity, and sustainability.
				</p>

				<form class="catalogue-search" action="/datasets" method="GET">
					<label class="search-field">
						<Icon icon={{ icon: 'search', set: 'tabler' }} />
						<input
							type="search"
							name="search"
							aria-label="Search all datasets"
							minlength="3"
							required
						/>
					</label>
					<button class="primary-button" type="submit">Search</button>
				</form>

				<div class="catalogue-stats">
					<a href="/datasets"><strong>{Number(data.package_count)}</strong> Datasets</a>
					<a href="#topics"><strong>{Number(data.tag_count)}</strong> Topics</a>
				</div>
			</header>

			<section id="data-products" class="products-section">
				<p class="eyebrow">Our data products</p>

				<div class="product-grid">
					{#each products as product}
						<a class="product-preview" href={`/data_products/${product.slug}`}>
							<div class="product-thumbnail">
								<img
									src={`/data_products/${product.slug}/thumbnail.webp`}
									class:exhale-thumbnail={product.slug === 'exhale'}
									alt={`${product.name} introductory image`}
									loading="lazy"
								/>
							</div>
							<div class="product-copy">
								<h3>{product.name}</h3>
								<p class="product-title">{product.title}</p>
								<p class="product-description">{product.description}</p>
								<span class="product-action">→</span>
							</div>
						</a>
					{/each}
				</div>
			</section>
		</div>
	</section>

	<div class="page-width catalogue-content">
		<section class="discovery-section">
			<h2>Find data for your research</h2>

			<div class="discovery-grid">
				<div class="groups-column">
					<h3>Groups</h3>

					<ul class="group-list">
						{#each data.groups as group}
							<li>
								<a href={filterLink('groups', typeof group === 'string' ? group : group.name)}>
									<span>{typeof group === 'string' ? group : group.display_name}</span>
									<span class="link-arrow">→</span>
								</a>
							</li>
						{:else}
							<li class="empty-state">Collections will appear here when available.</li>
						{/each}
					</ul>
				</div>

				<div id="topics" class="topics-column">
					<h3>Topics</h3>

					<ul class="topic-list">
						{#each data.tags.slice(0, 20) as tag}
							<li>
								<a href={filterLink('vocab_general', typeof tag === 'string' ? tag : tag.name)}>
									{typeof tag === 'string' ? tag : tag.display_name}
								</a>
							</li>
						{:else}
							<li class="empty-state">Topics will appear here when available.</li>
						{/each}
					</ul>
					{#if data.tags.length > 20}
						<ul class="topic-list additional-topics">
							{#each data.tags.slice(20, 40) as tag}
								<li>
									<a href={filterLink('vocab_general', typeof tag === 'string' ? tag : tag.name)}>
										{typeof tag === 'string' ? tag : tag.display_name}
									</a>
								</li>
							{/each}
						</ul>
					{/if}

				</div>
			</div>
		</section>

		<section class="latest-section">
			<div class="section-heading">
				<h2>Latest datasets</h2>
			</div>

			<div class="dataset-table-header">
				<span>#</span>
				<span>Dataset</span>
				<span class="group-header">Group</span>
				<span class="metadata-header">Format</span>
				<span></span>
			</div>
			<ol class="dataset-list">
				{#each latestDatasets as dataset, index}
					<li>
						<a class="dataset-row" href={`/datasets/${dataset.name}`}>
							<span class="dataset-index">{String(index + 1).padStart(2, '0')}</span>

							<div class="dataset-name">
								<h3>{dataset.title}</h3>
								{#if dataset.state === 'draft'}
									<p>Beta version</p>
								{/if}
							</div>

							<span class="dataset-group">{collection(dataset.groups)}</span>

							<div class="dataset-metadata">
								<span>{formats(dataset.resources)}</span>
							</div>

							<span class="dataset-view">View</span>
						</a>
					</li>
				{:else}
					<li class="empty-state">No datasets are available yet.</li>
				{/each}
			</ol>
			<div class="latest-actions">
				<a class="primary-button" href="/datasets">View all datasets</a>
			</div>
		</section>
	</div>
</div>

<style>
	.catalogue-landing {
		--paper: #faf9f5;
		--ink: #292d27;
		--muted: #66695f;
		--orange: #f09553;
		--link: #93502b;
		background: var(--paper);
		color: var(--ink);
		font-family:
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}

	.page-width {
		width: calc(100% - 2 * clamp(1.25rem, 4vw, 3.5rem));
		margin-inline: auto;
	}

	h1,
	h2,
	h3,
	p {
		margin: 0;
		text-wrap: wrap;
	}

	h1,
	h2,
	h3 {
		font-weight: 500;
	}

	a {
		color: inherit;
	}

	.catalogue-hero {
		position: relative;
		isolation: isolate;
		overflow: hidden;
		background: var(--secondary);
		color: white;
	}

	.hero-artwork {
		position: absolute;
		inset: 0 0 auto;
		height: 110lvh;
		z-index: -1;
		pointer-events: none;
		background: linear-gradient(var(--background), var(--secondary-accent));
	}

	.hero-artwork::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(transparent 60%, var(--secondary));
	}

	.lottie-artwork {
		position: absolute;
		inset: 0;
		opacity: 1;
	}

	.terrain-artwork {
		display: none;
	}

	.hero-content {
		padding-bottom: 4rem;
	}

	.eyebrow {
		text-transform: uppercase;
		letter-spacing: 0.08em;
		font-size: 0.75rem;
		line-height: 1.5;
	}

	.hero-heading {
		text-align: center;
		max-width: 1000px;
		min-height: calc(100svh - 4rem);
		margin: 0 auto;
		padding-block: 3rem;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
	}

	h1 {
		font-size: clamp(3rem, 6vw, 5rem);
		line-height: 1.15;
		letter-spacing: -0.035em;
	}

	.hero-heading > p {
		color: #f0f1f5;
		line-height: 1.7;
		margin-top: 1.25rem;
		font-size: clamp(1.05rem, 1.5vw, 1.25rem);
	}

	.catalogue-search {
		display: flex;
		gap: 0.85rem;
		width: 100%;
		max-width: 760px;
		margin: 2rem auto 0.75rem;
	}

	.catalogue-search .primary-button {
		min-height: 56px;
	}

	.search-field {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex: 1;
		min-width: 0;
		background: white;
		color: var(--ink);
		border-radius: 5px;
		padding-left: 1rem;
	}

	.catalogue-search input {
		min-height: 56px;
		border-radius: 5px;
		min-width: 0;
		flex: 1;
		border: 0;
		padding: 0.65rem 0.85rem;
		font: inherit;
		color: var(--ink);
		background: white;
	}

	.primary-button {
		display: inline-flex;
		justify-content: center;
		align-items: center;
		min-height: 44px;
		padding: 0.65rem 1.75rem;
		border: 1px solid var(--orange);
		border-radius: 999px;
		background: var(--orange);
		color: var(--tertiary-muted);
		font: inherit;
		font-weight: 500;
		text-decoration: none;
		cursor: pointer;
	}

	.primary-button:hover {
		background: #5dcba5;
		border-color: #5dcba5;
	}

	.latest-actions {
		display: flex;
		justify-content: flex-end;
		margin-top: 2rem;
	}

	.catalogue-stats {
		display: flex;
		justify-content: center;
		gap: 2rem;
		width: 100%;
		max-width: 760px;
		margin: 1.75rem auto 0;
		padding-top: 1.5rem;
		border-top: 1px solid var(--highlight);
		font-size: clamp(1.35rem, 3vw, 2.4rem);
	}

	.catalogue-stats a {
		text-decoration: none;
		background: var(--secondary-muted);
		padding: 1rem 1.25rem;
		border-radius: var(--radius);
		flex: 1;
	}

	.catalogue-stats strong {
		font-weight: 600;
		margin-right: 0.45rem;
	}

	.products-section {
		scroll-margin-top: 6rem;
	}

	.products-section > .eyebrow {
		color: #f6dcbe;
		font-size: clamp(1.1rem, 1.6vw, 1.35rem);
		padding-top: 1.25rem;
	}

	.product-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;
		margin-top: 1.5rem;
	}

	.product-preview {
		display: grid;
		grid-template-columns: clamp(140px, 15vw, 190px) minmax(0, 1fr);
		gap: 1.25rem;
		padding: 0.65rem;
		background: var(--background);
		color: white;
		border: 1px solid var(--highlight);
		border-radius: 5px;
		text-decoration: none;
	}

	.product-preview:hover {
		border-color: var(--orange);
	}

	.product-thumbnail {
		background: white;
		aspect-ratio: 1;
		align-self: start;
		overflow: hidden;
	}
	.product-thumbnail img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.product-thumbnail img.exhale-thumbnail {
		object-position: right center;
	}

	.product-copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: 0.4rem 0.6rem 0.4rem 0;
	}

	.product-copy h3 {
		font-size: 1.75rem;
		margin-top: 0.35rem;
	}

	.product-title {
		font-size: 1rem;
		line-height: 1.5;
		margin-top: 0.25rem;
	}

	.product-description {
		color: #e2e4eb;
		font-size: 1rem;
		line-height: 1.6;
		margin-block: 0.8rem 1rem;
	}

	.product-action {
		opacity: 0;
		font-size: 1.75rem;
		line-height: 1;
		color: var(--orange);
		margin-top: auto;
		align-self: flex-end;
	}

	.product-preview:hover .product-action,
	.product-preview:focus-visible .product-action {
		opacity: 1;
	}

	.catalogue-content h2 {
		font-size: clamp(1.6rem, 2.5vw, 2rem);
		line-height: 1.3;
	}

	.discovery-section {
		--muted: #e2e4eb;
		--link: var(--orange);
		background: var(--background);
		color: white;
		margin-inline: calc(-1 * clamp(1.25rem, 4vw, 3.5rem));
		padding: 4rem clamp(1.0625rem, 3.4vw, 2.975rem);
	}
	.discovery-section > h2 {
		color: var(--highlight);
		font-size: clamp(1.84rem, 2.875vw, 2.3rem);
		margin-bottom: 1.15rem;
	}
	.discovery-section .topic-list a {
		background: var(--secondary-muted);
		border: 1px solid transparent;
		color: white;
	}
	.discovery-section .topic-list a:hover {
		background: var(--orange);
		border-color: var(--orange);
		color: var(--tertiary-muted);
	}
	.discovery-grid {
		display: grid;
		grid-template-columns: minmax(180px, 0.8fr) minmax(0, 2.4fr);
		gap: 2.875rem;
		margin-top: 2.875rem;
	}

	.discovery-grid h3 {
		font-size: 1.725rem;
		margin-bottom: 1.4375rem;
	}

	.groups-column {
		padding-right: 2.5rem;
	}

	.group-list,
	.topic-list,
	.dataset-list {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.group-list a {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		padding-block: 0.92rem;
		border-bottom: 1px solid var(--highlight);
		font-size: 1.2rem;
		text-decoration: none;
	}

	.group-list a:hover {
		color: var(--link);
	}

	.link-arrow {
		color: var(--link);
		font-size: 1.1rem;
	}

	.group-list .link-arrow {
		opacity: 0;
	}

	.group-list a:hover .link-arrow,
	.group-list a:focus-visible .link-arrow {
		opacity: 1;
	}

	.topic-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.575rem;
	}

	.topic-list li {
		max-width: 100%;
		flex: 1 1 auto;
	}
	.topics-column > .topic-list {
		padding-top: 0.25rem;
	}
	.topics-column > .additional-topics {
		margin-top: 2.5rem;
	}

	.topic-list a {
		overflow-wrap: anywhere;
		display: block;
		text-align: center;
		padding: 0.69rem 1.035rem;
		background: #eeeee5;
		border-radius: 3px;
		font-size: 1.15rem;
		line-height: 1.5;
		text-decoration: none;
	}

	.topic-list a:hover {
		background: #d8e8de;
	}

	.latest-section {
		--muted: #e2e4eb;
		--link: var(--orange);
		font-size: 1.15rem;
		background: var(--background);
		color: white;
		margin-inline: calc(-1 * clamp(1.25rem, 4vw, 3.5rem));
		padding: 3.5rem clamp(1.25rem, 4vw, 3.5rem);
		padding-bottom: 5rem;
	}

	.section-heading {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1.5rem;
		margin-block: 0.7rem 1.5rem;
	}
	.latest-section h2 {
		color: var(--highlight);
		font-size: clamp(1.84rem, 2.875vw, 2.3rem);
	}

	.dataset-table-header,
	.dataset-row {
		display: grid;
		grid-template-columns: 30px minmax(0, 3fr) minmax(0, 0.8fr) minmax(0, 1fr) 3.5rem;
		align-items: center;
		gap: 1.5rem;
	}
	.dataset-table-header {
		padding-block: 0.75rem;
		color: var(--highlight);
		font-size: 1.1rem;
		font-weight: 500;
	}
	.dataset-row {
		padding-block: 1.5rem;
		border-bottom: 1px solid var(--highlight);
		text-decoration: none;
	}

	.dataset-row:hover h3 {
		color: var(--link);
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.dataset-view {
		color: var(--orange);
		text-align: right;
		text-decoration: underline;
		text-underline-offset: 4px;
	}

	.dataset-index {
		font-size: 0.9rem;
		color: var(--muted);
	}

	.dataset-name h3 {
		font-size: 1.15rem;
		line-height: 1.5;
	}

	.dataset-name p {
		font-size: 0.95rem;
		color: var(--muted);
		margin-top: 0.4rem;
	}

	.dataset-group {
		font-size: 1.15rem;
		color: white;
	}

	.dataset-metadata {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		font-size: 1.15rem;
		color: white;
	}

	.empty-state {
		color: var(--muted);
		font-size: 0.9rem;
		padding-block: 1rem;
	}

	.latest-section .empty-state {
		font-size: 1.05rem;
	}

	#topics {
		scroll-margin-top: 6rem;
	}

	@media (max-width: 800px) {
		.discovery-section,
		.latest-section {
			margin-inline: -1.5rem;
			padding-inline: 1.5rem;
		}
		.page-width {
			width: calc(100% - 3rem);
		}

		.product-preview {
			grid-template-columns: 130px minmax(0, 1fr);
			gap: 0.8rem;
		}

		.discovery-grid {
			grid-template-columns: minmax(160px, 1fr) minmax(0, 2fr);
			gap: 1.5rem;
		}

		.groups-column {
			padding-right: 1.5rem;
		}

		.dataset-table-header,
		.dataset-row {
			grid-template-columns: 24px minmax(0, 1fr) 3rem;
			gap: 1rem;
		}
		.dataset-table-header .group-header,
		.dataset-table-header .metadata-header {
			display: none;
		}
		.dataset-group::before {
			content: 'Group: ';
		}

		.dataset-group,
		.dataset-metadata {
			grid-column: 2;
		}

		.dataset-row > .dataset-view {
			grid-column: 3;
			grid-row: 1;
		}
	}

	@media (max-width: 600px) {
		.discovery-section,
		.latest-section {
			margin-inline: -1rem;
			padding-inline: 1rem;
		}
		.page-width {
			width: calc(100% - 2rem);
		}

		.hero-content {
			padding-top: 0;
		}

		.hero-heading {
			margin-block: 0;
		}

		.desktop-break {
			display: none;
		}

		.catalogue-search .primary-button {
			padding-inline: 1rem;
		}

		.catalogue-stats {
			gap: 1.25rem;
			font-size: 1.3rem;
		}

		.product-grid,
		.discovery-grid {
			grid-template-columns: 1fr;
		}

		.product-preview {
			grid-template-columns: 100px minmax(0, 1fr);
		}

		.groups-column {
			border-right: 0;
			padding-right: 0;
			padding-bottom: 1.5rem;
			border-bottom: 1px solid var(--highlight);
		}

		.section-heading {
			flex-direction: column;
			gap: 0.75rem;
		}

		.terrain-artwork {
			display: block;
			height: 100%;
			opacity: 0.28;
		}

		.terrain-artwork img {
			width: 100%;
			height: 100%;
			object-fit: cover;
		}

		.lottie-artwork {
			display: none;
		}
	}
	.more-topics {
		margin-top: 1.5rem;
	}
	.more-topics summary {
		text-align: right;
		color: var(--orange);
		font: inherit;
		cursor: pointer;
		list-style: none;
		padding-block: 0.5rem;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.more-topics summary::-webkit-details-marker {
		display: none;
	}
	.more-topics .less-label,
	.more-topics[open] .more-label {
		display: none;
	}
	.more-topics[open] .less-label {
		display: inline;
	}
	.more-topics[open] .topic-list {
		margin-top: 1rem;
	}
</style>
