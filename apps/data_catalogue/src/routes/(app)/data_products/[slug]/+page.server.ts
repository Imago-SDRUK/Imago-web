import { error } from '@sveltejs/kit'
import { env } from '$env/dynamic/public'
import type { PageServerLoad } from './$types'

const imagoUrl = env.PUBLIC_IMAGO_URL ?? 'http://127.0.0.1:5173'
const imagoHref = (path: string) => new URL(path, imagoUrl).toString()

type ResourceSection = {
	heading: string
	title: string
	description: string
	button: string
	image: string | null
	href: string | null
	additionalTool?: { title: string; description: string; button: string; href: string }
}

type Product = {
	title: string
	definition: string
	intro?: {
		heading: string
		paragraphs: string[]
		image: string | null
		imageAlt: string
	}
	dataset?: { title: string; description: string; href: string; image?: string; button?: string; sectionHeading?: string; introduction?: string }
	citations?: { label: string; text: string }[]
	steps?: { label: string; description: string }[]
	articles?: { title: string; minutes: number | null; image: string | null; href: string | null }[]
	dataTools?: ResourceSection
	bookOfImagery?: ResourceSection
	training?: ResourceSection
	events?: ResourceSection
}

const products: Record<string, Product> = {
	spf: {
		title: 'SPF',
		definition: 'Sun Probability Framework (SPF)',
		intro: {
			heading: 'Understanding local sunshine conditions across the UK',
			paragraphs: [
				'Sunshine can influence many aspects of daily life, from mental health and physical activity to house prices and local economies. However, existing UK sunshine data often lack the detail needed to explore these relationships at neighbourhood level.',
				'SPF uses satellite imagery to measure cloud cover across the UK at a fine resolution, providing an independent and consistent picture of local sunshine conditions. Covering small areas across all four UK nations, the data can be easily linked to census, health and economic datasets. This makes SPF a useful resource for researchers and policymakers exploring how sunshine influences wellbeing, communities and the places people live.'
			],
			image: '/data_products/spf/intro.webp',
			imageAlt: 'Sun Probability Framework introductory image'
		},
		dataset: {
			title: 'Mapping cloud probability',
			sectionHeading: 'Explore our datasets',
			introduction: 'Explore our SPF data across eight years, 2018 to 2025, and small-area level across all four nations.',
			description:
				'Explore sunlight exposure and cloud probability across the UK.',
			href: '/datasets?groups=spf',
			button: 'Explore SPF data',
			image: '/data_products/shared/uk-map.svg'
		},
		citations: [
			{
label: 'SPF 1.0',
				text: `@misc{https://doi.org/10.83203/5q5b-rw82,
  doi = {10.83203/5Q5B-RW82},
  url = {https://data.imago.ac.uk/data_products/spf},
  author = {Arribas-Bel, Dani and Aukloo, Hania and Bell, Brigid and
            Chen, Fang and Elsey, Jon and Franklin, Rachel and Head, Anna and
            Kingston, Richard and Kryukov, Vitaly and Mahabir, Ron and
            McNair, Eleanor and Pardy, Martina and Patranabis, Shaonlee and
            Peppa, Maria and Pietrostefani, Elisabetta and Radoux, Emma and
            Reed, Grace and Rowe, Francisco and Valipour Shokouhi, Behzad and
            Usmani, Munazza and Zafarpour, Reza},
  title = {SPF - Sun Probability Framework (Version 1.0)},
  publisher = {Imago - Data Service for Imagery},
  year = {2025}
}`
			},
			{
label: 'SPF 2.0',
				text: `@misc{https://doi.org/10.83203/ftr6-9s75,
  doi = {10.83203/FTR6-9S75},
  url = {https://data.imago.ac.uk/data_products/spf},
  author = {Arribas-Bel, Dani and Aukloo, Hania and Bell, Brigid and
            Chen, Fang and Elsey, Jon and Franklin, Rachel and Head, Anna and
            Kingston, Richard and Kryukov, Vitaly and Mahabir, Ron and
            McNair, Eleanor and Pardy, Martina and Patranabis, Shaonlee and
            Peppa, Maria and Pietrostefani, Elisabetta and Radoux, Emma and
            Reed, Grace and Rowe, Francisco and Valipour Shokouhi, Behzad and
            Usmani, Munazza and Zafarpour, Reza},
  keywords = {Housing and property, Energy, Health and wellbeing,
              Retail and Business, Sustainability, United Kingdom},
  language = {en},
  title = {SPF - Sun Probability Framework (Version 2.0)},
  publisher = {Imago - Data Service for Imagery},
  year = {2025},
  copyright = {Creative Commons Attribution 4.0 International}
}`
			}
		],
		steps: [
			{
				label: 'Access the datasets and review the documentation',
				description:
					'Browse the above datasets, then review the supporting documentation to understand the data structure, geographic boundaries, and any relevant methodological notes.'
			},
			{
				label: 'Choose the relevant UK area and year',
				description:
					'Select the Lower layer Super Output Area (LSOA) and year that you need.'
			},
			{
				label: 'Interpret cloud probability',
				description:
					'SPF estimates yearly satellite-based cloud probability. Values range from 0-100. Lower values indicate sunnier conditions; higher values indicate cloudier conditions.'
			},
			{
				label: 'Use the results for comparative analysis',
				description:
					'Compare SPF values across areas or years to identify relative differences in cloud probability. This can help inform research, policy, planning, and comparative studies.'
			}
		],
		articles: [
			{
				title: 'Imago releases SPF 2.0: UK Small area cloud and sunshine probability data',
				minutes: 4,
			image: '/data_products/spf/article1.webp',
				href: imagoHref('/news/imago-releases-spf-20-uk-small-area-cloud-and-sunshine-probability-data')
			},
			{
				title: 'Imago Releases Sun Probability Framework (SPF) 1.0: A Dataset Linking Cloudiness to People and Places',
				minutes: 3,
			image: '/data_products/spf/article2.webp',
				href: imagoHref('/news/imago-releases-sun-probability-framework-spf-10-a-dataset-linking-cloudiness-to-people-and-places')
			}
		],
		dataTools: {
				heading: 'Data tools',
				title: 'SPF Explorer',
				description:
					'Use our SPF Explorer to find a sunny place in the UK, or to visually browse our cloud probability data.',
				button: 'Try SPF Explorer',
				image: '/data_products/spf/tool-preview.png',
				href: 'https://imago-sdruk.github.io/spf-explorer/',
				additionalTool: {
					title: 'Imagolf',
					description: 'Try Imagolf, our UK geography game launched at the 2026 Imago Annual Summit. Answer questions about places across the UK using data from SPF and CLiVE.',
					button: 'Play Imagolf',
					href: 'https://imago-sdruk.github.io/imagolf/'
				}
			},
		bookOfImagery: {
				heading: 'Book of Imagery',
				title: 'Explore the Book of Imagery',
				description:
					'The Book of Imagery (BoI) is our freely available resource that supports foundational learning, technical training, applied analysis, decision support and capacity building for a range of users. Learn more about our annual small-area cloudiness indicators and how you can use and interpret them.',
				button: 'Read the BoI',
				image: '/data_products/shared/book-of-imagery.webp',
				href: 'https://boi.imago.ac.uk/chapters/spf.html'
			},
		training: {
				heading: 'Imago Training',
				title: 'Build your skills with Imago',
				description: 'Check out our easy-to-follow, research-track training that walks you through how to work with SPF data in R or Python.',
				button: 'Start training',
				image: '/data_products/shared/training.webp',
				href: 'https://imago-sdruk.github.io/Imago_training/spf.html'
			},
		events: {
				heading: 'Related Events',
				title: 'Annual Summit',
				description:
					'Following on from the success of last year, Imago is hosting its second annual summit on satellite imagery. The event will bring together both those already with awareness of satellite data and those wanting to explore its possibility, including researchers, engineers, practitioners, planners and policymakers.',
				button: 'Learn more',
				image: '/data_products/shared/event.webp',
				href: imagoHref('/events/imago-annual-summit-2026')
			}
	},
	clive: { title: 'CLiVE', definition: 'CLiVE' }
}

// Reuse the shared product layout and general resources without the SPF Explorer.
products.clive = {
	...products.spf,
	title: 'CLiVE',
	definition: 'CLiVE',
	dataset: {
		title: 'Explore CLiVE data',
		description: 'Browse CLiVE datasets and their supporting documentation.',
		href: '/datasets?groups=c-li-ve',
		button: 'Explore CLiVE data',
		image: '/data_products/shared/uk-map.svg'
	},
	dataTools: undefined,
	bookOfImagery: { ...products.spf.bookOfImagery!, button: 'Read the BoI', href: null, description: 'A practical guide to using satellite imagery in social research and policy. Explore how raw imagery can be turned into meaningful data about environments, infrastructure, people, and wellbeing, with methods and examples to help you use imagery in your own work.' },
	training: { ...products.spf.training!, description: 'Training', href: null },
	events: { ...products.spf.events! }
}

// Draft products share CLiVE's layout until their own content is available.
const createDraftProduct = (title: string): Product => ({
	...products.clive,
	title,
	definition: title,
	intro: {
		heading: `Discover ${title}`,
		paragraphs: [`An introduction to ${title} will be added here.`],
		image: `/data_products/${title.toLowerCase()}/intro.${title === 'Embeddings' ? 'png' : 'jpeg'}`,
		imageAlt: `${title} introductory image`
	},
	dataset: {
		title: `Explore ${title} data`,
		description: `Browse ${title} datasets and their supporting documentation.`,
		href: `/datasets?search=${encodeURIComponent(title)}`,
		button: `Explore ${title} data`,
		image: '/data_products/shared/uk-map.svg'
	},
	steps: products.clive.steps?.map((step) => ({
		...step,
		description: step.description.replaceAll('CLiVE', title)
	})),
	articles: products.clive.articles?.map((article) => ({
		...article,
		title: article.title.replaceAll('CLiVE', title)
	}))
})

products.embeddings = createDraftProduct('Embeddings')
products.rgb = createDraftProduct('RGB')
products.exhale = createDraftProduct('EXHALE')

// Apply CLiVE's supplied content after creating the other products' independent drafts.
products.clive = {
	...products.clive,
	citations: [
		{
label: 'CLiVE 1.0',
			text: `@misc{https://doi.org/10.83203/pbyv-hj54,
  doi = {10.83203/PBYV-HJ54},
  url = {https://data.imago.ac.uk/data_products/clive},
  author = {Arribas-Bel, Dani and Aukloo, Hania and Bell, Brigid and
            Chen, Fang and Elsey, Jon and Franklin, Rachel and Head, Anna and
            Kingston, Richard and Kryukov, Vitaly and Mahabir, Ron and
            McNair, Eleanor and Pardy, Martina and Patranabis, Shaonlee and
            Peppa, Maria and Pietrostefani, Elisabetta and Radoux, Emma and
            Reed, Grace and Rowe, Francisco and Valipour Shokouhi, Behzad and
            Usmani, Munazza and Zafarpour, Reza},
  keywords = {Climate, Temperature, Air pollution, Health and Wellbeing,
              Climate change, Floods},
  language = {en},
  title = {CLiVE: Climate Local Vulnerability and Exposure (Version 1.0)},
  publisher = {Imago - Data Service for Imagery},
  year = {2026},
  copyright = {Creative Commons Attribution 4.0 International}
}`
		}
	],
	definition: 'Climate Local Vulnerability and Exposure (CLiVE)',
	intro: {
		heading: 'Characterise environmental risk at local scales',
		paragraphs: [
			'Climate change is making extreme heat, flooding and air pollution more likely, but their effects are not the same everywhere in the UK. CLiVE helps researchers, local authorities and public health teams understand these risks by turning satellite imagery, climate models and flood data into accessible local indicators.',
			'Covering four key hazards, CLiVE provides ready-to-use data at neighbourhood and local authority level, which can be easily combined with demographic, deprivation and health data. The data may support users planning targeted action in environmental justice, public health, and local adaptation.'
		],
		image: '/data_products/clive/intro.webp',
		imageAlt: 'CLiVE introductory image'
	},
	dataset: {
		...products.clive.dataset!,
		sectionHeading: 'Explore our datasets',
		introduction: 'Explore time series for four UK hazards: extreme heat (air temperature, 2015–2024), heavy rainfall (precipitation, 2015–2024), air pollution (PM2.5, 2015–2024) and flooding (flood extents, 2012–2025).'
	},
	steps: [
		{
			label: 'Access the datasets and review the documentation',
			description: 'Browse the above datasets, then review the supporting documentation to understand the data structure, geographic boundaries, and any relevant methodological notes.'
		},
		{
			label: 'Choose the relevant data',
			description: 'Select the geographic area, year, and indicators that you need. CLiVE currently offers four key hazards across the UK: air temperature, flood risk, precipitation, and air pollution.'
		},
		{
			label: 'Interpret the data',
			description: 'Examine what each indicator measures and how values should be interpreted. Consider differences in spatial resolution, measurement units and methodology when comparing environmental conditions across locations.'
		},
		{
			label: 'Use the results for comparative analysis',
			description: 'Compare environmental indicators across areas or combine them with demographic, health and socioeconomic data to investigate patterns of exposure and vulnerability.'
		}
	],
	articles: [
		{
			title: 'CLiVE releases Air Pollution Dataset 1.0: UK small-area and local authority PM2.5 indicators',
			minutes: 3,
			image: '/data_products/clive/article1.webp',
			href: imagoHref('/news/clive-releases-air-pollution-dataset-10-uk-small-area-and-local-authority-pm25-indicators')
		},
		{
			title: 'Imago releases CLiVE Flooding Dataset v1.0: Neighbourhood-level flooding indicators for England',
			minutes: 2,
			image: '/data_products/clive/article2.webp',
			href: imagoHref('/news/imago-releases-clive-flooding-dataset-v10-neighbourhood-level-flooding-indicators-for-england')
		},
		{
			title: 'Imago releases CLiVE Climate Dataset v1.0: UK neighbourhood-level air temperature and precipitation indicators',
			minutes: 3,
			image: '/data_products/clive/article3.webp',
			href: imagoHref('/news/imago-releases-clive-climate-dataset-v10-uk-neighbourhood-level-air-temperature-and-precipitation-indicators')
		}
	],
	dataTools: {
			heading: 'Data tools',
			title: 'Imagolf',
			description: 'Try Imagolf, our UK geography game launched at the 2026 Imago Annual Summit. Answer questions about places across the UK using data from CLiVE and Imago’s Sun Probability Framework.',
			button: 'Play Imagolf',
			image: '/data_products/spf/tool-preview.png',
			href: 'https://imago-sdruk.github.io/imagolf/'
		},
	bookOfImagery: {
				...products.clive.bookOfImagery!,
				description: 'The Book of Imagery (BoI) is our freely available resource that supports foundational learning, technical training, applied analysis, decision support and capacity building for a range of users. Learn more about our hazard indicators and how they can support you in understanding local climate risk.',
				href: 'https://boi.imago.ac.uk/chapters/clive.html'
			},
	training: {
				...products.clive.training!,
				description: 'Check out our easy-to-follow, self-contained training materials. Whether you’re an expert in R and Python or have never used it, there’s a training course for you.',
				href: 'https://imago-sdruk.github.io/Imago_training/'
			}
}

products.rgb = {
	...products.rgb,
	citations: [
		{
label: 'RGB 1.0',
			text: `@misc{https://doi.org/10.83203/pg5m-2272,
  doi = {10.83203/PG5M-2272},
  url = {https://data.imago.ac.uk/data_products/rgb},
  author = {Arribas-Bel, Dani and Aukloo, Hania and Bell, Brigid and
            Chen, Fang and Elsey, Jon and Franklin, Rachel and Head, Anna and
            Kingston, Richard and Kryukov, Vitaly and Mahabir, Ron and
            McNair, Eleanor and Pardy, Martina and Patranabis, Shaonlee and
            Peppa, Maria and Pietrostefani, Elisabetta and Radoux, Emma and
            Reed, Grace and Rodgers, Sarah and Rowe, Francisco and
            Valipour Shokouhi, Behzad and Usmani, Munazza and Zafarpour, Reza},
  keywords = {Health and Wellbeing, Population, Sustainability,
              United Kingdom},
  language = {en},
  title = {RGB - Greenspace Indicators per LSOA in 2024 (Version 1.0.0)},
  publisher = {Imago - Data Service for Imagery},
  year = {2026},
  copyright = {Creative Commons Attribution 4.0 International}
}`
		}
	],
	definition: 'Resources in Green and Built Environments (RGB)',
	intro: {
		heading: 'RGB Green',
		paragraphs: [
			'Access to green spaces can influence physical and mental health, wellbeing and resilience to environmental hazards, but understanding how greenery varies between neighbourhoods can be challenging. RGB Green uses satellite imagery to provide consistent, detailed measures of vegetation coverage across more than 46,000 small areas throughout the UK.',
			'RGB offers ready-to-use indicators showing the total area and proportion of land covered by vegetation, alongside a national ranking for each neighbourhood. This makes it useful for researchers, urban planners and policymakers exploring health inequalities, environmental justice and the role of green spaces in creating healthier, more sustainable communities.'
		],
		image: '/data_products/rgb/intro.webp',
		imageAlt: 'RGB introductory image'
	},
	dataset: {
		...products.rgb.dataset!,
		href: '/datasets?groups=rgb',
		sectionHeading: 'Explore our datasets',
		introduction: 'Explore our national view of vegetation coverage at small-area level in 2024.'
	},
	steps: [
		{
			label: 'Access the datasets and review the documentation',
			description: 'Browse the above dataset, then review the supporting documentation to understand the data structure, geographic boundaries, and any relevant methodological notes.'
		},
		{
			label: 'Download the data',
			description: 'RGB Green offers a national view of vegetation coverage across more than 46,000 small statistical areas across the UK in 2024.'
		},
		{
			label: 'Interpret the data',
			description: 'Consider differences in spatial resolution, measurement units and methodology when comparing environmental conditions across locations.'
		},
		{
			label: 'Use the results for comparative analysis',
			description: 'Compare vegetation coverage across areas or combine it with demographic, health and socioeconomic data to understand geographical disparities in environmental conditions.'
		}
	],
	articles: [],
	dataTools: undefined,
	bookOfImagery: undefined,
	training: undefined
}

products.exhale = {
	...products.exhale,
	citations: [
		{
label: 'EXHALE 1.0',
			text: `@misc{https://doi.org/10.83203/fd0d-3y89,
  doi = {10.83203/FD0D-3Y89},
  url = {https://data.imago.ac.uk/data_products/exhale},
  author = {Arribas-Bel, Dani and Aukloo, Hania and Bell, Brigid and
            Beltran, Emiliano and Cabrera, Carmen and Chen, Fang and
            Elsey, Jon and Franklin, Rachel and Head, Anna and Huang, Weiming and
            Iradukunda, Rodgers and Kingston, Richard and Kryukov, Vitaly and
            Mahabir, Ron and McNair, Eleanor and Pardy, Martina and
            Patranabis, Shaonlee and Peppa, Maria and
            Pietrostefani, Elisabetta and Radoux, Emma and Reed, Grace and
            Rowe, Francisco and Valipour Shokouhi, Behzad and Usmani, Munazza and
            Zafarpour, Reza and Zheng, Leran},
  keywords = {FOS: Social sciences, FOS: Social and economic geography,
              Hazard exposure, Air pollution, Public health, Spatial inequalities},
  language = {en},
  title = {Air Pollution Exposure Indicators},
  publisher = {Imago and HASP},
  year = {2026},
  copyright = {Creative Commons Attribution 4.0 International}
}`
		}
	],
	definition: 'Exposure to Hazards using Activity, Location and Environment (EXHALE)',
	intro: {
		heading: 'Discover local human exposure to air pollution',
		paragraphs: [
			'Air pollution exposure is a place-based environmental hazard with unequal social consequences, meaning two neighbourhoods in the same city can experience different levels of exposure. Exposure to Hazards using Activity, Location and Environment (EXHALE) combines air pollution data with population and anonymised mobile phone data to provide a detailed indicator of how different communities are exposed to air pollution. The indicators are made available for familiar UK geographies and consider both residential exposure and exposure at locations visited through everyday activity.',
			'Its three sets of indicators capture residential exposure by population group, changes in residential exposure over time and exposure as people move around during a typical day. Covering five key pollutants, the data can help researchers, public health teams and policymakers identify vulnerable communities, investigate environmental inequalities and better understand the health impacts of air pollution.'
		],
		image: '/data_products/exhale/intro.jpg',
		imageAlt: 'EXHALE introductory image'
	},
	dataset: {
		...products.exhale.dataset!,
		href: '/datasets?groups=exhale',
		sectionHeading: 'Explore our datasets',
		introduction: 'Explore our static (census-year and longitudinal) and dynamic exposure indicators.'
	},
	steps: [
		{
			label: 'Access the datasets and review the documentation',
			description: 'Browse the above datasets, then review the supporting documentation to understand the data structure, geographic boundaries, and any relevant methodological notes.'
		},
		{
			label: 'Choose the relevant data',
			description: 'The datasets vary by geography and pollutant. Select the indicator set you need: static or dynamic exposure indicators.'
		},
		{
			label: 'Interpret the data',
			description: 'Examine what each indicator measures and how values should be interpreted. Consider differences in spatial resolution, measurement units and methodology when comparing environmental conditions across locations.'
		},
		{
			label: 'Use the results for comparative analysis',
			description: 'Compare exposure indicators across areas or combine them with demographic, health and socioeconomic data to investigate patterns of exposure and vulnerability.'
		}
	],
	articles: [
		{
			title: 'Imago and HASP release Static Air Pollution Exposure Indicators',
			minutes: 3,
			image: '/data_products/exhale/article1.webp',
			href: imagoHref('news/imago-and-hasp-release-static-air-pollution-exposure-indicators')
		}
	],
	dataTools: {
			heading: 'Data tools',
			title: 'EXHALE data explorer',
			description: 'Check out our data explorer, which allows you to visualise EXHALE’s exposure indicators for different pollutants and key vulnerable groups.',
			button: 'Try EXHALE Explorer',
			image: '/data_products/exhale/tool-preview.webp',
			href: 'https://www.franciscorowe.com/atlas/exhale/'
		},
	bookOfImagery: {
					...products.exhale.bookOfImagery!,
					description: 'The Book of Imagery (BoI) is our freely available resource that supports foundational learning, technical training, applied analysis, decision support and capacity building for a range of users. Learn more how you can use air pollution and residential population data to measure exposure and inequalities in exposure.',
					href: 'https://boi.imago.ac.uk/chapters/exhale-static.html'
				},
	training: undefined
}

products.embeddings = {
	...products.embeddings,
	citations: [
		{
label: 'Embeddings 1.0',
			text: `@misc{https://doi.org/10.83203/y5ne-5v45,
  doi = {10.83203/Y5NE-5V45},
  url = {https://data.imago.ac.uk/data_products/embeddings},
  author = {Arribas-Bel, Dani and Aukloo, Hania and Bell, Brigid and
            Chen, Fang and Elsey, Jon and Franklin, Rachel and Head, Anna and
            Kingston, Richard and Kryukov, Vitaly and Mahabir, Ron and
            McNair, Eleanor and Pardy, Martina and Patranabis, Shaonlee and
            Peppa, Maria and Pietrostefani, Elisabetta and Radoux, Emma and
            Reed, Grace and Rowe, Francisco and Valipour Shokouhi, Behzad and
            Usmani, Munazza and Zafarpour, Reza},
  keywords = {Health and Wellbeing, Housing and Property, Sustainability,
              United Kingdom, Embeddings},
  language = {en},
  title = {Google Satellite Embedding V1 - small areas},
  publisher = {Imago - Data Service for Imagery},
  year = {2026},
  copyright = {Creative Commons Attribution 4.0 International}
}`
		}
	],
	definition: 'Embeddings',
	intro: {
		heading: 'Small-area level Google satellite embeddings',
		paragraphs: [
			'Understanding how neighbourhoods change over time is important for researching issues such as inequality, health and urban development, but traditional indicators may not capture the full complexity of local environments. Satellite embeddings use patterns in satellite imagery to create detailed representations of places, capturing characteristics of the built environment that are difficult to measure using conventional data.',
			'Our datasets make Google’s satellite embeddings accessible at small-area level across the UK. You can combine our ready-to-use data with census, deprivation and other datasets to explore patterns in the physical environment, compare neighbourhoods and changes over time.'
		],
		image: '/data_products/embeddings/intro.webp',
		imageAlt: 'Embeddings introductory image'
	},
	dataset: {
		...products.embeddings.dataset!,
		sectionHeading: 'Explore our datasets',
		introduction: 'Explore our satellite embeddings accessible at small-area level across the UK, covering 46,844 areas annually from 2017 to 2024.'
	},
	steps: [
		{
			label: 'Access the datasets and review the documentation',
			description: 'Browse the above datasets, then review the supporting documentation to understand the data structure, geographic boundaries, and any relevant methodological notes.'
		},
		{
			label: 'Interpret the data',
			description: 'Examine what each indicator measures and how values should be interpreted. Consider differences in spatial resolution, measurement units and methodology when comparing embeddings across locations.'
		},
		{
			label: 'Use the results for comparative analysis',
			description: 'Compare embeddings across areas or combine them with demographic, health and socioeconomic data to understand relationships in inequality, health outcomes, and urban change.'
		}
	],
	articles: [
		{
			title: 'Perspective: What Battersea Power Station taught me about the value of satellite embeddings',
			minutes: 4,
			image: '/data_products/embeddings/article1.webp',
			href: imagoHref('/news/perspective-what-battersea-power-station-taught-me-about-the-value-of-satellite-embeddings')
		},
		{
			title: 'Imago releases Google satellite embeddings at the small-area level across UK',
			minutes: 3,
			image: '/data_products/embeddings/article2.webp',
			href: imagoHref('/news/imago-releases-google-satellite-embeddings-at-the-small-area-level-across-uk')
		}
	],
	dataTools: {
			heading: 'Data tools',
			title: 'Imago UK Similarity Explorer',
			description: 'This tool lets you explore the (dis)similarity of small areas in the UK. Underneath this tool are satellite embeddings, compressed representations of images taken from satellite, that can be compared with each other to ascertain how different two areas are.',
			button: 'Try Similarity Explorer',
			image: '/data_products/embeddings/tool-preview.webp',
			href: 'https://imago-sdruk.github.io/embeddings-uk-explorer/'
		},
	bookOfImagery: {
				...products.embeddings.bookOfImagery!,
				description: 'The Book of Imagery (BoI) is our freely available resource that supports foundational learning, technical training, applied analysis, decision support and capacity building for a range of users. Learn more about satellite embeddings and how to use them in social research and policy.',
				href: 'https://boi.imago.ac.uk/chapters/embeddings.html'
			},
	training: {
				...products.embeddings.training!,
				description: 'Check out workshop materials for our Embedding embeddings across social research and policy (EMBED2Social) project. EMBED2Social aims to accelerate and widen the adoption of image embedding technology in applied contexts, unlocking the potential of satellite data for research, policy, and decision-making. The workshop focuses on how satellite embeddings can be used in real-world tasks such as semantic search, unsupervised learning, and predictive modelling.',
				href: 'https://imago-sdruk.github.io/EMBED2Social-Workshop-2026/'
			}
}

export const load: PageServerLoad = ({ params }) => {
	if (!Object.hasOwn(products, params.slug))
		error(404, { id: 'product-not-found', message: 'Product not found' })
	return { product: products[params.slug], imagoUrl }
}
