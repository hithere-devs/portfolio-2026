import { ProjectsData } from '@/types';

export const projectsData: ProjectsData = {
	featured: [
		{
			title: 'ClientSQL',
			post: 'clientsql',
			description:
				'Teams hand AI coding tools shared production credentials with no scope and no trail. ClientSQL gives every person and every client its own access. An agent can never do more than its human, and risky changes wait for someone else to approve them.',
			link: 'https://clientsql.com',
			tag: '13 Go services, 140+ tests, built solo',
		},
		{
			title: 'mutefeed',
			post: 'mutefeed',
			description:
				'A Chrome extension that scores each LinkedIn post against what you care about and folds away the rest. The model answers 13 typed questions instead of writing an opinion, so every score is a number you can set a limit on. It still works offline.',
			link: 'https://mutefeed.lol',
			source: 'https://github.com/hithere-devs/signal-linkedin',
			tag: 'TypeScript, React, Manifest V3',
		},
	],
	more: [
		{
			title: 'Huntly Job Hunters',
			post: 'huntly',
			description:
				'Finds jobs that fit your resume and applies to them. I built the apply engine. It reads the employer’s own form, checks every field after filling it, and asks you instead of guessing.',
			credit: 'With Ayan Mansuri',
			link: 'https://job-hunters-ui.vercel.app',
			source: 'https://github.com/hithere-devs/Job-Hunters-api',
		},
		{
			title: 'Optimus Code',
			post: 'optimus-code-ad',
			description:
				'Daily practice for coding and system design interviews. You set a goal for each track, and a day only turns green when all of them are done.',
			credit: 'With Ayan Mansuri',
			link: 'https://optimus-code-ui.vercel.app',
		},
		{
			title: 'Family Tree',
			post: 'family-tree',
			description:
				'A searchable tree for my relatives, in English and Urdu. It works out how any two people are related, and routes the lines so they never cross a person.',
			credit: 'Solo',
			note: 'Private, for family only',
		},
		{
			title: 'Quran Recitation Tracker',
			post: 'quran-recitation-tracker',
			description:
				'Start reciting and it finds the surah and ayah, then highlights each word as you say it. It matches against all 6,236 ayat in the browser.',
			credit: 'Solo',
			link: 'https://quran-rt.vercel.app',
			source: 'https://github.com/hithere-devs/quran-rt',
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
