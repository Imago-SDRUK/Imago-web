import { env } from '$env/dynamic/public'
import type { Routes } from '@imago/ui'

export const ROUTES: Routes = [
	{
		label: 'Home',
		href: '/',
		subpaths: [
			{
				label: 'Imago',
				href: env.PUBLIC_IMAGO_URL ?? 'http://127.0.0.1:5173'
			},
			{
				label: 'Data catalogue',
				href: env.PUBLIC_IMAGO_DATA_CATALOGUE_URL ?? 'http://127.0.0.1:5174'
			}
		]
	},
	{
		label: 'Datasets',
		href: '/datasets',
		subpaths: []
	},

	// {
	// 	label: 'Topics',
	// 	href: '/topics',
	// 	subpaths: [
	// 		{
	// 			label: 'SRF',
	// 			href: '/topics/srf'
	// 		}
	// 	]
	// },
	// { label: 'Login', href: '/auth/login', subpaths: [] }
]

// only shown to people allowed to use the playground, see routes/+layout.server.ts.
// No href of its own: the label just opens this menu
export const PLAYGROUND_ROUTE: Routes[number] = {
	label: 'Playground',
	subpaths: [
		{ label: 'My requests', href: '/playground/requests' },
		{ label: 'New request', href: '/playground' }
	]
}

export const ADMIN_ROUTES = {
	label: 'Admin',
	href: '/admin/settings',
	subpaths: [
		{ label: 'Datasets', href: '/admin/settings/datasets' },
		{ label: 'Groups', href: '/admin/settings/groups' },
		{ label: 'Permissions', href: '/admin/settings/permissions' },
		{ label: 'Registration', href: '/admin/settings/registration' },
		{ label: 'Users', href: '/admin/settings/users' }
	]
}
