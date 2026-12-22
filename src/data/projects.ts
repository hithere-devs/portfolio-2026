import { ProjectsData } from '@/types';

export const projectsData: ProjectsData = {
	featured: [
		{
			title: 'ClientSQL',
			description:
				'Teams hand AI coding tools shared production credentials with no scope and no trail. ClientSQL gives every person and every client its own access. An agent can never do more than its human, and risky changes wait for someone else to approve them.',
			link: 'https://clientsql.com',
			tag: '13 Go services, 140+ tests, built solo',
		},
		{
			title: 'mutefeed',
			description:
				'A Chrome extension that scores each LinkedIn post against what you care about and folds away the rest. The model answers 13 typed questions instead of writing an opinion, so every score is a number you can set a limit on. It still works offline.',
			link: 'https://mutefeed.lol',
			source: 'https://github.com/hithere-devs/signal-linkedin',
			tag: 'TypeScript, React, Manifest V3',
		},
	],
	past: [
		{
			title: 'Autoflow',
			description: 'AI workflows on a drag-and-drop canvas',
			link: 'https://github.com/hithere-devs/autoflow',
			tag: 'Platform',
		},
		{
			title: 'Warmup Tool',
			description: 'Sorts Gmail and Outlook mail, then replies with AI',
			link: 'https://github.com/hithere-devs/warmup-tool',
			tag: 'Automation',
		},
		{
			title: 'You Reply',
			description: 'Drafts replies to YouTube comments',
			link: 'https://github.com/hithere-devs/youreply',
			tag: 'AI',
		},
		{
			title: 'Movie App',
			description: 'Film and TV search in React Native',
			link: 'https://github.com/hithere-devs/movieapp',
			tag: 'Mobile',
		},
	],
};
