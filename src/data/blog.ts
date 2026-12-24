export interface PostLink {
	label: string;
	href: string;
}

export interface BlogPostMeta {
	slug: string;
	title: string;
	/** One or two sentences under the title, also used as the page description. */
	excerpt: string;
	date: string;
	dateISO: string;
	minutes: number;
	/** What the post is about, e.g. the project name. */
	subject: string;
	/** Cover colours: `ground` behind the art, `ink` on it, `accent` on the dark page. */
	theme: { ground: string; ink: string; accent: string };
	links: PostLink[];
}

/** In reading order. The first one leads the blog page. */
export const blogPosts: BlogPostMeta[] = [
	{
		slug: 'clientsql',
		title: 'An agent should never have more access than its human',
		excerpt:
			'How I built ClientSQL: one rule, a review no agent can skip, and a test that kills it at the worst possible moment.',
		date: 'December 2026',
		dateISO: '2026-12-22',
		minutes: 5,
		subject: 'ClientSQL',
		theme: { ground: '#f2592f', ink: '#1c0c06', accent: '#ff8a66' },
		links: [{ label: 'clientsql.com', href: 'https://clientsql.com' }],
	},
	{
		slug: 'huntly',
		title: 'Filling in the form was never the hard part',
		excerpt:
			'Huntly applies to jobs for you. In September most of its applications failed. Here’s what was really breaking, and how I rebuilt it.',
		date: 'December 2026',
		dateISO: '2026-12-22',
		minutes: 4,
		subject: 'Huntly Job Hunters',
		theme: { ground: '#ffdf70', ink: '#000000', accent: '#ffdf70' },
		links: [
			{ label: 'job-hunters-ui.vercel.app', href: 'https://job-hunters-ui.vercel.app' },
			{ label: 'Source', href: 'https://github.com/hithere-devs/Job-Hunters-api' },
		],
	},
	{
		slug: 'mutefeed',
		title: 'Thirteen small questions instead of one big prompt',
		excerpt: 'How mutefeed scores a LinkedIn post, and why I stopped asking a model for its opinion.',
		date: 'December 2026',
		dateISO: '2026-12-22',
		minutes: 4,
		subject: 'mutefeed',
		theme: { ground: '#d5dfba', ink: '#22301a', accent: '#c0d392' },
		links: [
			{ label: 'mutefeed.lol', href: 'https://mutefeed.lol' },
			{ label: 'Source', href: 'https://github.com/hithere-devs/signal-linkedin' },
		],
	},
	{
		slug: 'family-tree',
		title: '1,482 relatives, and no line runs through any of them',
		excerpt: 'I built a family tree app for my relatives. Drawing it so anyone could read it was the hard part.',
		date: 'December 2026',
		dateISO: '2026-12-22',
		minutes: 4,
		subject: 'Family Tree',
		theme: { ground: '#bfe6d0', ink: '#053b2c', accent: '#7fdcae' },
		links: [],
	},
	{
		slug: 'quran-recitation-tracker',
		title: 'Finding your place in the Quran by ear',
		excerpt:
			'A tracker that listens, works out the surah and ayah, and follows you word by word. Most of it is old-fashioned string matching.',
		date: 'December 2026',
		dateISO: '2026-12-22',
		minutes: 3,
		subject: 'Quran Recitation Tracker',
		theme: { ground: '#f7f4ec', ink: '#1c1917', accent: '#fcd34d' },
		links: [
			{ label: 'quran-rt.vercel.app', href: 'https://quran-rt.vercel.app' },
			{ label: 'Source', href: 'https://github.com/hithere-devs/quran-rt' },
		],
	},
	{
		slug: 'optimus-code-ad',
		title: 'Making a one-minute ad for Optimus Code',
		excerpt: 'Ayan built the app. I made the film. Here’s how, including the version I threw away.',
		date: 'December 2026',
		dateISO: '2026-12-22',
		minutes: 3,
		subject: 'Optimus Code',
		theme: { ground: '#a78bfa', ink: '#130c2b', accent: '#b9a3ff' },
		links: [{ label: 'optimus-code-ui.vercel.app', href: 'https://optimus-code-ui.vercel.app' }],
	},
	{
		slug: 'how-we-walked-into-yc',
		title: 'How we walked into YC',
		excerpt:
			'The story of taking Samora’s voice engine from an empty repo to a production system that handles real phone calls, in real dialects, at real scale, and why I never doubted YC would say yes.',
		date: 'March 2026',
		dateISO: '2026-03-01',
		minutes: 3,
		subject: 'Samora AI (YC W26)',
		theme: { ground: '#5b7cff', ink: '#050b1f', accent: '#8ba3ff' },
		links: [
			{ label: 'samora.ai', href: 'https://samora.ai' },
			{ label: 'Watch the launch', href: 'https://youtu.be/YgXGz0OOvG8' },
		],
	},
];

export const getPostBySlug = (slug: string): BlogPostMeta | undefined => blogPosts.find((post) => post.slug === slug);
