<script lang="ts">
	import type { PageData } from './$types'
	import { PlayerLottie } from '@imago/ui'
	import { tick } from 'svelte'

	let { data }: { data: PageData } = $props()
	const product = $derived(data.product)
	const allNewsUrl = $derived(new URL('/news', data.imagoUrl).toString())
	const resourceSections = $derived(
		[product.dataTools, product.bookOfImagery, product.training, product.events]
			.filter((section) => section !== undefined)
	)
	const sectionCount = $derived(
		(product.intro ? 1 : 0) + (product.dataset ? 1 : 0) +
		(product.articles?.length ? 1 : 0) + resourceSections.length
	)

	let citationCopied = $state(false)
	let selectedCitationIndex = $state(0)
	let citationFormat = $state<'plain' | 'bibtex'>('plain')
	let citationScroller: HTMLDivElement | undefined = $state()
	let scrollThumbHeight = $state(0)
	let scrollThumbTop = $state(0)
	let scrollable = $state(false)
	const updateCitationScrollbar = () => {
		if (!citationScroller) return
		const { clientHeight, scrollHeight, scrollTop } = citationScroller
		scrollable = scrollHeight > clientHeight + 1
		scrollThumbHeight = scrollable ? Math.max(24, clientHeight * clientHeight / scrollHeight) : 0
		scrollThumbTop = scrollable ? (scrollTop / (scrollHeight - clientHeight)) * (clientHeight - scrollThumbHeight) : 0
	}
	const dragCitationScrollbar = (event: PointerEvent) => {
		if (!citationScroller) return
		const scroller = citationScroller
		const thumb = event.currentTarget as HTMLElement
		const startY = event.clientY
		const startScroll = scroller.scrollTop
		const travel = scroller.clientHeight - scrollThumbHeight
		if (travel <= 0) return
		thumb.setPointerCapture(event.pointerId)
		const move = (moveEvent: PointerEvent) => {
			scroller.scrollTop = startScroll + (moveEvent.clientY - startY) * (scroller.scrollHeight - scroller.clientHeight) / travel
		}
		const stop = () => {
			thumb.removeEventListener('pointermove', move)
			thumb.removeEventListener('pointerup', stop)
			thumb.removeEventListener('pointercancel', stop)
		}
		thumb.addEventListener('pointermove', move)
		thumb.addEventListener('pointerup', stop)
		thumb.addEventListener('pointercancel', stop)
		event.preventDefault()
	}
	const citations = $derived(product.citations ?? [])
	const selectedCitation = $derived(citations[selectedCitationIndex] ?? citations[0])
	const plainCitation = $derived.by(() => {
		const bibtex = selectedCitation?.text ?? ''
		const field = (name: string) => bibtex.match(new RegExp(`(?:^|\\n)\\s*${name}\\s*=\\s*\\{([^{}]*)\\}`, 'i'))?.[1]?.replace(/\s+/g, ' ').trim() ?? ''
		const authorList = field('author').split(/\s+and\s+/).map((name) => {
			const [family, given = ''] = name.split(',').map((part) => part.trim())
			const initials = given.split(/[\s-]+/).filter(Boolean).map((part) => `${part[0]}.`).join(' ')
			return `${family}, ${initials}`
		})
		const authors = authorList.length > 1
			? `${authorList.slice(0, -1).join(', ')} and ${authorList.at(-1)}`
			: (authorList[0] ?? '')
		const fullTitle = field('title')
		const version = fullTitle.match(/\s*\(Version ([^)]+)\)$/i)?.[1]
		return {
			authors,
			year: field('year'),
			title: fullTitle.replace(/\s*\(Version [^)]+\)$/i, ''),
			version: version ? `, version ${version}` : '',
			publisher: field('publisher'),
			doi: `https://doi.org/${field('doi')}`
		}
	})
	const citationText = $derived(citationFormat === 'bibtex'
		? (selectedCitation?.text ?? '')
		: `${plainCitation.authors} (${plainCitation.year}) ${plainCitation.title}${plainCitation.version} [dataset]. ${plainCitation.publisher}. Available at: ${plainCitation.doi}`)
	$effect(() => {
		citationText
		const scroller = citationScroller
		if (!scroller) return
		const observer = new ResizeObserver(updateCitationScrollbar)
		observer.observe(scroller)
		tick().then(updateCitationScrollbar)
		return () => observer.disconnect()
	})

	const copyCitation = async () => {
		await navigator.clipboard.writeText(citationText)
		citationCopied = true
		window.setTimeout(() => (citationCopied = false), 2000)
	}

</script>

<svelte:head>
	<title>{product.definition} | Imago</title>
	<meta name="description" content={product.intro?.heading ?? product.definition} />
</svelte:head>

<article
	class="product-page full-width blank-images"
	class:embeddings-product={product.title === 'Embeddings'}
	class:exhale-product={product.title === 'EXHALE'}
	class:tools-expanded={resourceSections.length > 0}
>
	<div class="product-background">
		<div class="terrain-background"><img src="/images/terrain_1.png" alt="" /></div>
		<div class="animated-background">
			<PlayerLottie play src="/lottie/city/data.json" width="100%" />
		</div>
	</div>
	<div class="product-content">
		<nav class="breadcrumb">
			<a href="/#data-products">Data Products</a><span>/</span>
			<span>{product.title}</span>
		</nav>
		<!-- <h1>{product.definition}</h1> -->
		<h1 style="text-wrap: wrap;">{product.definition}</h1>
		{#if product.intro}
			<section class="hero hero-plain">
				<div class="hero-image">
					{#if product.intro.image}
						<img src={product.intro.image} alt={product.intro.imageAlt} />
					{:else}
						<div class="image-placeholder landscape">
							<span class="sun"></span>
							<div>
								<!-- <span class="eyebrow">Sunlight across the UK</span>
							<p>A different perspective<br />on the places we live.</p> -->
								<!-- <small>Landscape image placeholder</small> -->
							</div>
						</div>
					{/if}
				</div>
				<div class="intro-copy">
					<div class="intro-paragraphs">
						<h2 id="intro-heading">{product.intro.heading}</h2>
						{#each product.intro.paragraphs as paragraph}<p>{paragraph}</p>{/each}
					</div>
					{#if sectionCount > 3}
						<nav class="section-links" aria-label="On this page">
							{#if product.dataset}<a href="#datasets">Datasets</a>{/if}
							{#if product.articles?.length}<a href="#articles">Related reading</a>{/if}
							{#each resourceSections as tool, index}
								<a href={`#tool-${index}`}>{tool.heading === 'Book of Imagery' ? 'BOI' : tool.heading === 'Imago Training' ? 'Training' : tool.heading === 'Related Events' ? 'Events' : tool.heading}</a>
							{/each}
						</nav>
					{/if}
				</div>
			</section>
		{/if}

		{#if product.dataset && product.steps?.length}
			<section id="datasets" class="section data-guide">
				<h2>{product.dataset.sectionHeading ?? product.dataset.button ?? `Explore ${product.title} data`}</h2>
				<p class="dataset-introduction">{product.dataset.introduction ?? 'Access the datasets and follow the steps below to get started.'}</p>
				<div class="guide-layout">
					{#if product.dataset.image}
						<div class="guide-map"><img src={product.dataset.image} alt="UK map" /></div>
					{/if}
					<div id="using-the-data" class="guide-instructions">
						<h3 class="guide-heading">How to use the data product</h3>
						<ol class="guide-steps">
							{#each product.steps as step, index}
								<li>
									<div class="guide-step-heading">
										<span class="guide-number">{index + 1}</span>
										<h4>{step.label}</h4>
									</div>
									<p>{step.description}</p>
								</li>
							{/each}
						</ol>
						{#if selectedCitation}<aside class="citation-box" aria-live="polite">
							<p class="citation-title">Cite our data</p>
							<div class="citation-format-tabs" aria-label="Citation format">
								<button type="button" class:active={citationFormat === 'plain'} aria-pressed={citationFormat === 'plain'} onclick={() => { citationFormat = 'plain'; citationCopied = false }}>Plain text</button>
								<button type="button" class:active={citationFormat === 'bibtex'} aria-pressed={citationFormat === 'bibtex'} onclick={() => { citationFormat = 'bibtex'; citationCopied = false }}>BibTeX</button>
							</div>
							<div class="citation-scroll-wrapper">
							<div class="citation-code" bind:this={citationScroller} onscroll={updateCitationScrollbar} tabindex="0" role="region" aria-label="Citation text">
								{#if citations.length > 1}
									<div class="citation-tabs" aria-label="Citation versions">
										{#each citations as citation, index}
											<button
												type="button"
												class:active={selectedCitationIndex === index}
												onclick={() => {
													selectedCitationIndex = index
													citationCopied = false
												}}
											>{citation.label}</button
											>
										{/each}
									</div>
								{/if}
								<button
									class="copy-citation"
									type="button"
									disabled={!citationText}
									onclick={copyCitation}
									aria-label="Copy citation to clipboard"
									title={citationCopied ? 'Copied to clipboard' : 'Copy citation to clipboard'}
								>
									{#if citationCopied}
										<span>Copied to clipboard</span>
									{:else}
										<svg viewBox="0 0 24 24" aria-hidden="true">
											<rect x="9" y="9" width="11" height="11" rx="1"></rect>
											<path d="M15 9V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h4"></path>
										</svg>
									{/if}
								</button>
								{#if citationFormat === 'bibtex'}
									<code>{citationText}</code>
								{:else}
									<div class="plain-citation">{plainCitation.authors} ({plainCitation.year}) <em>{plainCitation.title}</em>{plainCitation.version} [dataset]. {plainCitation.publisher}. Available at: <a href={plainCitation.doi}>{plainCitation.doi}</a></div>
								{/if}
							</div>
							{#if scrollable}<div class="citation-scroll-indicator" aria-hidden="true"><div class="citation-scroll-thumb" style:height={`${scrollThumbHeight}px`} style:top={`${scrollThumbTop}px`} onpointerdown={dragCitationScrollbar} role="presentation"></div></div>{/if}
							</div>
						</aside>{/if}
					</div>
				</div>
				<div class="guide-action">
					<a class="button" href={product.dataset.href}
						>{product.dataset.button ?? 'Explore datasets'}</a
					>
				</div>
			</section>
		{/if}
		


		{#if product.articles?.length}
			<section id="articles" class="section open-news">
				<h2 id="articles-heading">Related reading</h2>
				<div
					class="article-grid"
					class:two-articles={product.articles.length === 2}
					class:one-article={product.articles.length === 1}
				>
					{#each product.articles as article, index}
						<article class="reading-card">
							<svelte:element
								this={article.href ? 'a' : 'div'}
								class="article-image"
								href={article.href ?? undefined}
							>
								{#if article.image}<img src={article.image} alt={article.title} loading="lazy" />{:else}<div
										class="image-placeholder"
										class:clouds={index === 0}
										class:hills={index === 1}
									>
										<!-- <span>Image coming soon</span> -->
									</div>{/if}
							</svelte:element>
							{#if article.minutes !== null}<span class="read-time">{article.minutes} min read</span
								>{/if}
							<h3>
								{#if article.href}
									<a class="article-title-link" href={article.href}>{article.title}</a>
								{:else}
									{article.title}
								{/if}
							</h3>
						</article>
					{/each}
				</div>
				<div class="all-news"><a class="button" href={allNewsUrl}>All news</a></div>
			</section>
		{/if}

		{#each resourceSections as tool, index}
			{@const isLightSection = (index + (product.articles?.length ? 1 : 0)) % 2 === 0}
			<section
				id={index === 0 ? 'tools' : undefined}
				class="section"
				class:tool-feature={true}
				class:tool-feature-reversed={index % 2 === 1}
				class:tool-feature-light={isLightSection}
				class:plain-resource={true}
				class:training-feature={tool.heading === 'Imago Training'}
			>
				{#if isLightSection}
					<div class="tool-feature-background">
						<div class="terrain-background"><img src="/images/terrain_1.png" alt="" /></div>
						<div class="animated-background">
							<PlayerLottie play src="/lottie/city/data.json" width="100%" />
						</div>
					</div>
				{/if}
				<h2 id={`tool-${index}`}>{tool.heading}</h2>
				<div class="feature-banner tool-banner">
					<div
						class="tool-image"
						class:embeddings-tool-preview={product.title === 'Embeddings' && tool.title === 'Imago UK Similarity Explorer'}
					>
						{#if tool.image}<img src={tool.image} alt={tool.title} loading="lazy" />{:else}<div
								class="image-placeholder"
								class:map-preview={index === 0}
							>
								<!-- <span>{index === 0 ? 'Map preview coming soon' : 'Image coming soon'}</span> -->
							</div>{/if}
					</div>
					<div class="banner-copy">
						{#if tool.heading !== 'Book of Imagery'}<h3>{tool.title}</h3>{/if}
						<p>{tool.description}</p>
						{#if tool.additionalTool}
							<div class="tool-link-action"><a class="button" href={tool.href ?? undefined}>{tool.button}</a></div>
							<div class="additional-tool">
								<h3>{tool.additionalTool.title}</h3>
								<p>{tool.additionalTool.description}</p>
								<div class="tool-link-action"><a class="button" href={tool.additionalTool.href}>{tool.additionalTool.button}</a></div>
							</div>
						{/if}
					</div>
					{#if !tool.additionalTool}
					{#if tool.href}
						<a class="button" href={tool.href}>{tool.button}</a>
					{:else}
						<button class="button" type="button" disabled title="Coming soon">{tool.button}</button>
					{/if}
					{/if}
				</div>
			</section>
		{/each}

		{#if !product.intro}<p class="empty-product">Product information is being prepared.</p>{/if}
	</div>
</article>

<style>
	.product-page {
		--lottie-opacity: 0.15;
		--ink: #292d27;
		--muted: #66695f;
		--rust: #f09553;
		--button-hover: #5dcba5;
		--paper: #faf9f5;
		--card-radius: 12px;
		max-width: 1264px;
		margin: 2rem auto 5rem;
		padding: 2.5rem clamp(1.25rem, 4vw, 3.5rem) 3.5rem;
		position: relative;
		isolation: isolate;
		background: var(--secondary);
		color: var(--ink);
		font-family:
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}
	/* Optional full-screen layout. The original .product-page styles remain above. */
	.product-page.full-width {
		width: 100%;
		max-width: none;
		min-height: calc(100svh - 4rem);
		margin: 0;
		box-sizing: border-box;
	}
	.product-background {
		position: absolute;
		inset: -4rem 0 auto;
		height: 110svh;
		z-index: -1;
		overflow: hidden;
		pointer-events: none;
		background: linear-gradient(var(--background), var(--secondary-accent));
	}
	.product-background::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(transparent 55%, var(--secondary));
	}
	.product-background .animated-background {
		opacity: var(--lottie-opacity);
	}
	.product-page.orange-light-sections {
		--lottie-opacity: 0.25;
	}
	.product-background .terrain-background img {
		opacity: 0.15;
	}
	.terrain-background {
		height: 100%;
	}
	.terrain-background img {
		opacity: 0.25;
	}
	.animated-background {
		display: none;
	}

	
	.product-content > h1,
	.product-content > .section > h2 {
		color: white;
	}
	.product-content > .section > h2 {
		font-size: clamp(1.75rem, 2.8vw, 2.25rem);
		margin-bottom: 2.25rem;
	}
	.reading-card,
	.usage,
	.feature-banner {
		--ink: #ffffff;
		--muted: #e2e4eb;
		color: var(--ink);
		background: var(--background);
		border: 1px solid var(--highlight);
		border-radius: var(--card-radius);
	}
	.reading-card {
		padding: 1rem;
		border-radius: var(--card-radius);
	}
	@media (min-width: 768px) {
		.terrain-background {
			display: none;
		}
		.animated-background {
			display: flex;
			align-items: flex-end;
			height: 100%;
			background: linear-gradient(transparent, var(--secondary));
		}
		.animated-background :global(.lottie-player-container) {
			width: 100%;
		}
	}
	.breadcrumb {
		display: flex;
		gap: 0.65rem;
		align-items: center;
		margin-bottom: 1rem;
		font-size: 0.95rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--rust);
	}
	a {
		color: inherit;
	}
	.breadcrumb a {
		text-decoration: none;
	}
	h1 {
		margin: 0 0 2rem;
		font-size: clamp(2rem, 4.5vw, 3.5rem);
		line-height: 1.1;
		font-weight: 500;
		letter-spacing: -0.04em;
	}
	h2 {
		margin: 0 0 1.25rem;
		font-size: clamp(1.5rem, 2.4vw, 2rem);
		line-height: 1.3;
		font-weight: 500;
		letter-spacing: -0.02em;
	}
	h3 {
		margin: 0.4rem 0 0.55rem;
		font-size: 1.3rem;
		line-height: 1.4;
		font-weight: 500;
	}
	p {
		margin: 0;
		font-size: clamp(1.05rem, 1.2vw, 1.15rem);
		line-height: 1.8;
		color: var(--muted);
	}
	.hero {
		display: grid;
		grid-template-columns: 1.25fr 1fr;
		gap: 2rem 2.5rem;
		align-items: start;
		padding-block: clamp(2rem, 4vw, 3rem);
		--ink: #ffffff;
		--muted: #f0f1f5;
		color: var(--ink);
	}
	.hero-image {
		aspect-ratio: 3 / 2;
		overflow: hidden;
	}
	.exhale-product .hero-image {
		aspect-ratio: 6 / 5;
	}
	.exhale-product .hero-image img {
		object-position: right center;
	}
	img {
		width: 100%;
		height: 100%;
		display: block;
		object-fit: cover;
	}
	.intro-copy {
		display: flex;
		flex-direction: column;
		align-self: stretch;
	}
	.section-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		margin-top: 1.5rem;
	}
	.section-links a {
		color: var(--rust);
		font-size: 1.05rem;
		font-weight: 700;
		text-underline-offset: 4px;
	}
	.hero-orange .intro-copy {
		display: contents;
	}
	.hero-orange .hero-image {
		grid-column: 1;
		grid-row: 1;
	}
	.hero-orange .intro-paragraphs {
		grid-column: 2;
		grid-row: 1;
		align-self: center;
	}
	.intro-copy h2,
	.intro-copy p {
		text-wrap: wrap;
	}
	.intro-copy p {
		color: white;
	}
	.intro-copy p,
	.tool-feature-light .banner-copy p {
		font-weight: 500;
		text-align: justify;
	}
	.hero-plain .intro-copy h2,
	.product-page .tool-feature-light.plain-resource .tool-banner .banner-copy h3 {
		color: var(--highlight);
	}
	.intro-paragraphs.orange-intro {
		background: color-mix(in srgb, var(--rust) 75%, transparent);
		padding: clamp(1.5rem, 3vw, 2.5rem);
		padding-right: clamp(1.25rem, 4vw, 3.5rem);
		margin-right: calc(-1 * clamp(1.25rem, 4vw, 3.5rem));
		color: var(--tertiary-muted);
	}
	.intro-paragraphs.orange-intro h2,
	.intro-paragraphs.orange-intro p {
		color: var(--tertiary-muted);
	}
	.intro-paragraphs.orange-intro h2 {
		font-size: clamp(1.3rem, 2vw, 1.5rem);
		line-height: 1.35;
		margin: 0 0 1rem;
	}
	.intro-copy p + p {
		margin-top: 1rem;
	}
	.section {
		margin-top: 3.25rem;
		scroll-margin-top: 5rem;
	}
	.feature-banner {
		display: flex;
		align-items: center;
		gap: 1.75rem;
		padding: 1.75rem 2rem;
	}
	.dataset-symbol {
		flex: 0 0 80px;
		height: 100px;
		overflow: hidden;
	}
	.dataset-symbol img {
		object-fit: contain;
		object-position: center;
	}
	.banner-copy {
		flex: 1;
		min-width: 0;
	}
	.banner-copy p {
		font-size: 1.05rem;
	}
	.eyebrow {
		display: block;
		text-transform: uppercase;
		letter-spacing: 0.13em;
		font-size: 0.75rem;
		line-height: 1.5;
		color: var(--rust);
	}
	.button {
		display: inline-flex;
		justify-content: center;
		align-items: center;
		gap: 1.25rem;
		flex-shrink: 0;
		padding: 0.6rem 1rem;
		background: var(--rust);
		color: var(--tertiary-muted);
		font: inherit;
		font-size: 0.95rem;
		font-weight: 600;
		border-radius: 999px;
		text-decoration: none;
		border: 1px solid var(--rust);
		width: 190px;
		height: 44px;
		max-width: 100%;
	}
	a.button:hover {
		background: var(--button-hover);
		border-color: var(--button-hover);
	}
	.button:disabled {
		cursor: default;
	}
	.usage {
		overflow: hidden;
	}
	summary {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		padding: 1.5rem;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary h2 {
		margin: 0;
	}
	.toggle {
		width: 26px;
		height: 26px;
		background: var(--rust);
		color: white;
		border-radius: 50%;
		display: grid;
		place-items: center;
		transition: transform 0.15s;
	}
	.toggle .collapse,
	details[open] .toggle .expand {
		display: none;
	}
	details[open] .toggle .collapse {
		display: inline;
	}
	ol {
		padding: 0;
		margin: 0;
		list-style: none;
	}
	li {
		display: flex;
		gap: 1rem;
		border-top: 1px solid #ffffff26;
		padding: 1.3rem 1.5rem;
	}
	.step-number {
		display: grid;
		place-items: center;
		flex: 0 0 24px;
		height: 24px;
		border-radius: 50%;
		background: var(--rust);
		color: white;
		font-size: 0.9rem;
	}
	li h3 {
		margin: 0.25rem 0 0.35rem;
		font-size: 1.2rem;
	}
	li p {
		font-size: 1.05rem;
	}
	.article-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.5rem;
	}
	.article-image {
		display: block;
		aspect-ratio: 2 / 1;
		overflow: hidden;
	}
	@media (min-width: 601px) {
		.article-grid.two-articles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			width: calc(66.6667% - 0.5rem);
			margin-inline: auto;
		}
		.article-grid.one-article {
			grid-template-columns: minmax(0, 1fr);
			width: calc(33.3333% - 1rem);
			margin-inline: auto;
		}
	}
	.read-time {
		display: block;
		text-align: right;
		margin: 0.65rem 0;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.reading-card h3 {
		width: 100%;
		text-wrap: wrap;
		min-height: 3em;
	}
	.article-title-link {
		color: inherit;
		text-decoration: none;
	}
	.article-title-link:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.tool-image {
		width: 380px;
		aspect-ratio: 1634 / 1134;
		flex-shrink: 0;
		overflow: hidden;
	}
	.tool-image img {
		object-fit: contain;
	}
	.image-placeholder {
		width: 100%;
		height: 100%;
		display: grid;
		place-items: center;
		background: #dedfd6;
		color: #51584e;
		font-size: 0.9rem;
		position: relative;
		overflow: hidden;
	}
	.landscape {
		background: linear-gradient(
			155deg,
			#d4e0df 0%,
			#e9e4cd 48%,
			#9ba58c 49%,
			#738568 75%,
			#435b45 100%
		);
		display: flex;
		align-items: flex-end;
		padding: 2rem;
	}
	.landscape > div {
		position: relative;
		z-index: 1;
	}
	.landscape .eyebrow,
	.landscape p,
	.landscape small {
		color: #fff;
	}
	.landscape p {
		margin: 0.5rem 0 1.5rem;
		font-size: clamp(1.1rem, 2vw, 1.65rem);
		line-height: 1.35;
	}
	.landscape small {
		font-size: 0.85rem;
	}
	.sun {
		position: absolute;
		width: 75px;
		height: 75px;
		border-radius: 50%;
		top: 17%;
		right: 17%;
		background: #fff3cc;
		box-shadow: 0 0 70px 30px #fff3cc77;
	}
	.clouds {
		background: linear-gradient(170deg, #cbdce1, #f1f2ed 65%, #aeb9ad);
	}
	.hills {
		background: linear-gradient(160deg, #e4dfce 45%, #a6aa92 46%, #6d7c63);
	}
	.map-preview {
		background: #334b61;
		color: #d7e5ec;
	}
	.empty-product {
		margin-top: 2rem;
	}
	/* Full-width resource sections. */
	.tool-feature {
		margin-inline: calc(-1 * clamp(1.25rem, 4vw, 3.5rem));
		margin-top: 0;
		padding: clamp(3rem, 7vw, 6rem) clamp(1.25rem, 4vw, 3.5rem);
		min-height: 90svh;
		display: flex;
		flex-direction: column;
		justify-content: center;
		border-top: 1px solid var(--highlight);
		background: var(--background);
		color: white;
	}
	.tool-feature-light {
		position: relative;
		isolation: isolate;
		background: var(--secondary);
	}
	.tool-feature-background {
		position: absolute;
		inset: 0;
		z-index: -1;
		overflow: hidden;
		pointer-events: none;
		background: linear-gradient(var(--secondary), var(--secondary-accent));
	}
	.tool-feature-background .animated-background {
		opacity: var(--lottie-opacity);
	}
	.tool-feature-light .tool-banner {
		background: transparent;
	}
	.tool-feature > h2 {
		font-size: clamp(1.75rem, 2.8vw, 2.25rem);
		margin-bottom: 2.25rem;
	}
	.tool-feature .tool-banner {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		gap: 1.5rem clamp(2rem, 5vw, 5rem);
		padding: 0;
		border: none;
		border-radius: 0;
		background: transparent;
	}
	.tool-feature .tool-image {
		grid-column: 1;
		grid-row: 1 / 3;
		width: 100%;
		max-width: none;
	}
	.tool-feature .banner-copy {
		align-self: end;
	}
	.additional-tool {
		margin-top: 2rem;
	}
	.tool-link-action {
		display: flex;
		justify-content: flex-end;
		margin-top: 1.5rem;
	}
	.tool-feature .banner-copy h3 {
		font-size: clamp(1.3rem, 2vw, 1.5rem);
		line-height: 1.2;
		text-wrap: wrap;
	}
	.tool-feature .banner-copy p {
		font-size: clamp(1.1rem, 1.5vw, 1.25rem);
	}
	.tool-feature-light .banner-copy p {
		color: white;
	}
	.tool-feature-light.orange-paragraphs .banner-copy {
		margin-left: calc(-1 * clamp(1.25rem, 4vw, 3.5rem));
		padding: clamp(1.5rem, 3vw, 2.5rem);
		padding-left: clamp(1.25rem, 4vw, 3.5rem);
		background: color-mix(in srgb, var(--rust) 75%, transparent);
		color: var(--tertiary-muted);
	}
	.tool-feature-light.orange-paragraphs .banner-copy h3 {
		color: var(--tertiary-muted);
		font-size: clamp(1.3rem, 2vw, 1.5rem);
		line-height: 1.35;
		margin: 0 0 1rem;
	}
	.tool-feature-light.orange-paragraphs .banner-copy p {
		color: var(--tertiary-muted);
		font-size: clamp(1.05rem, 1.2vw, 1.15rem);
		line-height: 1.8;
		margin: 0;
	}
	.tool-feature .button {
		grid-column: 2;
		align-self: start;
		margin: 0;
	}
	.plain-resource .tool-banner > .button {
		justify-self: end;
		margin-left: auto;
	}
	.tool-feature-reversed .tool-image {
		grid-column: 2;
	}
	.tool-feature-reversed .banner-copy,
	.tool-feature-reversed .button {
		grid-column: 1;
	}
	.tool-feature-reversed .banner-copy {
		grid-row: 1;
	}
	@media (min-width: 901px) {
		.training-feature:not(.tool-feature-reversed) .tool-banner {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
		}
		.training-feature.tool-feature-reversed .tool-banner {
			grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		}
	}
	@media (max-width: 900px) {
		.tool-feature {
			min-height: auto;
		}
		.tool-feature .tool-banner {
			grid-template-columns: minmax(0, 1fr);
		}
		.tool-feature .tool-image,
		.tool-feature .banner-copy,
		.tool-feature .button {
			grid-column: 1;
			grid-row: auto;
		}
		.tool-feature .tool-image {
			width: 100%;
			max-width: none;
		}
	}
	@media (max-width: 900px) {
		.hero {
			grid-template-columns: 1fr;
			gap: 1.5rem;
		}
		.hero-orange .hero-image,
		.hero-orange .intro-paragraphs {
			grid-column: 1;
			grid-row: auto;
		}
		.feature-banner {
			flex-wrap: wrap;
		}
		.feature-banner .button {
			margin-left: auto;
		}
		.tool-image {
			width: 260px;
		}
	}
	@media (max-width: 600px) {
		.tool-feature-light.orange-paragraphs .banner-copy {
			margin-left: -1rem;
			padding-left: 1rem;
		}
		.intro-paragraphs.orange-intro {
			margin-right: -1rem;
			padding-right: 1rem;
		}
		.tool-feature {
			margin-inline: -1rem;
			padding-inline: 1rem;
		}
		.product-page {
			margin: 1rem 0.75rem 3rem;
			padding: 1.5rem 1rem 2rem;
		}
		.article-grid {
			grid-template-columns: 1fr;
			gap: 2rem;
		}
		.reading-card h3 {
			min-height: auto;
		}
		.feature-banner {
			padding: 1.25rem;
			gap: 1rem;
		}
		.dataset-symbol {
			flex-basis: 56px;
			height: 70px;
		}
		.feature-banner .button {
			width: 100%;
			margin: 0;
		}
		.tool-image {
			width: 100%;
			max-width: none;
		}
		.tool-banner .banner-copy {
			flex-basis: 100%;
		}
		.section {
			margin-top: 2.5rem;
		}
	}

	
	/* Extend Events to the footer without an extra page-padding gap. */
	.product-page.full-width.tools-expanded {
		padding-bottom: 0;
	}
	.tools-expanded .tool-feature:last-child {
		padding-bottom: calc(clamp(3rem, 7vw, 6rem) + 3.5rem);
	}
	#articles.open-news {
		margin-top: 0;
		padding-block: clamp(3rem, 7vw, 6rem);
	}
	.open-news .reading-card {
		padding: 0;
		border: none;
		border-radius: 0;
		background: transparent;
	}
	.all-news {
		display: flex;
		justify-content: center;
		margin-top: 3rem;
	}
	.product-page .tool-banner .banner-copy h3 {
		color: var(--highlight);
	}
	.product-page .tool-feature-light .tool-banner .banner-copy h3 {
		color: white;
	}
	.product-page .tool-feature-light.orange-paragraphs .tool-banner .banner-copy h3 {
		color: var(--tertiary-muted);
	}
	.orange-panel-action {
		display: flex;
		justify-content: flex-end;
		margin-top: 1.5rem;
	}
	.orange-panel-action .button {
		background: var(--highlight);
		border-color: var(--highlight);
	}
	.orange-panel-action .button:hover {
		background: var(--highlight);
		border-color: var(--highlight);
		box-shadow: 0 4px 12px #00000030;
	}
	.blank-images .image-placeholder {
		background: white;
	}
	.blank-images .image-placeholder > * {
		display: none;
	}
	.data-guide {
		border-block: 1px solid var(--highlight);
		margin-inline: calc(-1 * clamp(1.25rem, 4vw, 3.5rem));
		padding: clamp(3rem, 6vw, 5rem) clamp(1.25rem, 4vw, 3.5rem);
		background: var(--background);
		--muted: #e2e4eb;
		color: white;
	}
	.dataset-introduction {
		color: white;
		margin: -1rem 0 2.25rem;
	}
	#datasets p,
	.usage p {
		font-size: clamp(1.125rem, 1.3vw, 1.25rem);
	}
	.guide-layout,
	.guide-action {
		display: grid;
		grid-template-columns: minmax(180px, 0.7fr) minmax(0, 1.7fr);
		gap: clamp(2rem, 5vw, 5rem);
		align-items: center;
	}
	.guide-map {
		width: min(100%, 260px);
		justify-self: center;
	}
	.guide-map img {
		height: auto;
		object-fit: contain;
	}
	.guide-instructions {
		scroll-margin-top: 6rem;
	}
	.guide-heading {
		margin: 0 0 2.25rem;
		font-size: 1.5rem;
		text-wrap: wrap;
		color: var(--highlight);
	}
	.guide-steps {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2.5rem 2rem;
	}
	.guide-steps li {
		display: block;
		border: none;
		padding: 0;
	}
	.citation-box {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 18rem;
		margin-top: 2.5rem;
		padding: 1.25rem;
		background: var(--rust);
		color: var(--tertiary-muted);
	}
	.citation-title {
		margin: 0 0 0.85rem;
		color: var(--tertiary-muted) !important;
		font-size: 1.1rem;
		font-weight: 500;
	}
	.citation-format-tabs {
		display: flex;
		gap: 0;
	}
	.citation-format-tabs button {
		border: 0;
		border-radius: 0.5rem 0.5rem 0 0;
		padding: 0.5rem 0.9rem;
		background: color-mix(in srgb, var(--rust) 55%, white);
		color: var(--tertiary-muted);
		font: inherit;
		cursor: pointer;
	}
	.citation-format-tabs button.active {
		background: color-mix(in srgb, var(--rust) 26%, white);
		font-weight: 700;
	}
	.citation-scroll-wrapper {
		position: relative;
		flex: 1;
		min-height: 0;
	}
	.citation-code {
		position: relative;
		height: 100%;
		box-sizing: border-box;
		overflow: auto;
		padding: 1rem 1.75rem 1rem 1rem;
		background: color-mix(in srgb, var(--rust) 26%, white);
		color: var(--tertiary-muted);
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		scrollbar-width: none;
	}
	.citation-code::-webkit-scrollbar {
		display: none;
	}
	.citation-scroll-indicator {
		position: absolute;
		inset: 0 2px 0 auto;
		width: 8px;
		opacity: 0;
		transition: opacity 0.15s;
	}
	.citation-scroll-wrapper:hover .citation-scroll-indicator,
	.citation-scroll-wrapper:focus-within .citation-scroll-indicator {
		opacity: 1;
	}
	.citation-scroll-thumb {
		position: absolute;
		width: 6px;
		right: 1px;
		background: #888;
		border-radius: 999px;
		cursor: grab;
		touch-action: none;
	}
	.citation-tabs {
		display: flex;
		gap: 0.5rem;
		margin: -0.15rem 0 1rem;
	}
	.citation-tabs button {
		border: 1px solid var(--tertiary-muted);
		padding: 0.35rem 0.7rem;
		background: transparent;
		color: var(--tertiary-muted);
		font: inherit;
		font-size: 0.8rem;
		cursor: pointer;
	}
	.citation-tabs button.active {
		background: var(--tertiary-muted);
		color: color-mix(in srgb, var(--rust) 26%, white);
	}
	.copy-citation {
		position: sticky;
		top: 0;
		float: right;
		z-index: 1;
		margin-left: 1rem;
		display: inline-flex;
		align-items: center;
		border: 0;
		padding: 0.25rem;
		background: transparent;
		color: var(--tertiary-muted);
		font: inherit;
		font-size: 0.8rem;
		cursor: pointer;
	}
	.copy-citation:hover svg {
		transform: translateY(-1px);
	}
	.copy-citation svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 1.6;
	}
	.citation-box code {
		display: block;
		padding: 0;
		clear: both;
		background: transparent;
		color: var(--tertiary-muted);
		white-space: pre-wrap;
		user-select: text;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.9rem;
		line-height: 1.65;
	}
	.plain-citation {
		clear: both;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: 1rem;
		line-height: 1.7;
		overflow-wrap: anywhere;
		user-select: text;
	}
	.guide-step-heading {
		display: flex;
		align-items: center;
		gap: 0.85rem;
		margin-bottom: 1rem;
	}
	.guide-step-heading h4 {
		margin: 0;
		color: var(--rust);
		font-size: 1.25rem;
		text-transform: uppercase;
		font-weight: 400;
		letter-spacing: 0.08em;
	}
	.guide-number {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: var(--rust);
		color: var(--tertiary-muted);
		font-size: 1rem;
		flex-shrink: 0;
	}
	.guide-action {
		margin-top: 3rem;
	}
	.guide-action .button {
		grid-column: 2;
		justify-self: end;
		margin-right: 0;
	}
	.embeddings-product .guide-action .button,
	.embeddings-product .tool-banner > .button {
		display: grid;
		place-items: center;
		text-align: center;
		line-height: 1.2;
		width: auto;
		min-width: 190px;
		height: 44px;
		white-space: nowrap;
	}
	.tool-image.embeddings-tool-preview {
		aspect-ratio: 1200 / 579;
	}
	@media (max-width: 700px) {
		.guide-layout,
		.guide-action,
		.guide-steps {
			grid-template-columns: 1fr;
		}
		.guide-map {
			width: 180px;
		}
		.guide-action .button {
			grid-column: 1;
			justify-self: center;
			margin-right: 0;
		}
	}
	@media (max-width: 600px) {
		.data-guide {
			margin-inline: -1rem;
			padding-inline: 1rem;
		}
	}
</style>
