export interface Chapter {
	id: string;
	title: string;
	body: string;
	note?: string;
}

/** Numbers here come from the résumé. Keep both in step. */
export const chapters: Chapter[] = [
	{
		id: 'one-call',
		title: 'One call',
		body: 'December 2024. I was the first engineer at Samora AI and the repository was empty. Every cube out there is a phone call. This one is the first.',
	},
	{
		id: 'inside',
		title: 'Inside the call',
		body: 'I built the first real-time pipeline on LiveKit, with barge-in, IVR traversal, voicemail detection and operator takeover. Tools start running before the caller has finished talking.',
	},
	{
		id: 'one-day',
		title: '100,000 a day',
		body: 'This block is exactly 100,000 cubes, one for every call in a single day. I led the team that scaled the pipeline to this load, 3 to 4 million calls a month.',
		note: 'Drag to turn it.',
	},
	{
		id: 'audit',
		title: 'What went wrong',
		body: 'I cut the problem into 10 domains, each with its own spec. QA audited 10,000 to 20,000 pilot calls turn by turn. Tool calls came out right about 60% of the time. Amber is the rest.',
		note: 'Amber shows the rate, not individual calls.',
	},
	{
		id: 'training',
		title: 'Post-trained',
		body: 'I moved the agents to Qwen 3 32B and Gemma 3 on our own GPUs, then trained each failure class on audited calls: SFT for tool calling, DPO for language and guardrails.',
	},
	{
		id: 'legal',
		title: 'Now, case files',
		body: 'Hearing Desk turns a disability claimant’s exhibit file into a pre-hearing brief, then checks every citation against the record. A line the record doesn’t back gets flagged. It’s live in pilot.',
	},
];

export const pipeline = [
	{ name: 'Listen', detail: 'SIP, WebRTC, VAD' },
	{ name: 'Transcribe', detail: 'Streaming STT' },
	{ name: 'Think', detail: 'Qwen 3, Gemma 3' },
	{ name: 'Act', detail: 'CRM, email, transfer' },
	{ name: 'Speak', detail: 'Streaming TTS' },
];

export const metrics = {
	tools: { label: 'Tool calling', before: 60, after: 87.5, shown: '85–90%', method: 'SFT' },
	language: { label: 'Multilingual', before: 60, after: 91, shown: '91%', method: 'DPO' },
} as const;
