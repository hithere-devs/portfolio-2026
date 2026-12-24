'use client';

import { useEffect, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Heading {
	id: string;
	text: string;
}

/** Progress bar plus a contents list built from the post's own headings. */
export default function ReadingGuide() {
	const { scrollYProgress } = useScroll();
	const [headings, setHeadings] = useState<Heading[]>([]);
	const [active, setActive] = useState('');

	useEffect(() => {
		const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-post] h2[id]'));
		setHeadings(nodes.map((n) => ({ id: n.id, text: n.textContent ?? '' })));
		const update = () => {
			const passed = nodes.filter((n) => n.getBoundingClientRect().top < window.innerHeight * 0.35);
			setActive(passed.at(-1)?.id ?? '');
		};
		update();
		window.addEventListener('scroll', update, { passive: true });
		return () => window.removeEventListener('scroll', update);
	}, []);

	const list = (
		<ol className='space-y-1'>
			{headings.map((h) => (
				<li key={h.id}>
					<a
						href={`#${h.id}`}
						aria-current={active === h.id ? 'location' : undefined}
						className={cn('block py-1.5 text-[0.95rem] leading-snug transition-colors hover:text-white', active === h.id ? 'font-semibold text-[var(--accent)]' : 'text-slate-400')}
					>
						{h.text}
					</a>
				</li>
			))}
		</ol>
	);

	return (
		<>
			<motion.div aria-hidden className='fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-[var(--accent)]' style={{ scaleX: scrollYProgress }} />
			<nav aria-label='On this page' className='sticky top-28 hidden max-h-[calc(100vh-9rem)] overflow-y-auto xl:block'>
				<p className='mb-2 text-sm font-semibold text-white'>On this page</p>
				{list}
			</nav>
			<details className='group mb-10 rounded-2xl bg-white/[0.06] px-5 xl:hidden'>
				<summary className='flex h-12 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden'>
					On this page
					<ChevronDown className='h-5 w-5 transition-transform group-open:rotate-180' />
				</summary>
				<div className='pb-4'>{list}</div>
			</details>
		</>
	);
}
