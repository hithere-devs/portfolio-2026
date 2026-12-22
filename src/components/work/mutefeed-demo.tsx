'use client';

import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const posts = [
	{ score: 91, text: 'We cut p95 from 2.1s to 340ms by moving one index. Query plans inside.', why: 'Evidence, technical depth' },
	{ score: 12, text: 'I got rejected 47 times. Then a stranger on a train changed my life.', why: 'Personal story, no information' },
	{ score: 78, text: 'What broke when we moved 40 services to Temporal, in order.', why: 'Original, actionable' },
	{ score: 34, text: 'Comment “AGENT” and I’ll DM you my 90-page prompt vault.', why: 'Engagement bait' },
	{ score: 58, text: 'Hiring update: we’re growing the platform team in Q1.', why: 'Relevant, thin on detail' },
];

export default function MutefeedDemo() {
	const [limit, setLimit] = useState(70);
	const id = useId();
	const muted = posts.filter((p) => p.score < limit).length;

	return (
		<div className='rounded-3xl bg-slate-100 p-5 text-slate-900 sm:p-8'>
			<label htmlFor={id} className='flex items-baseline justify-between gap-4'>
				<span className='text-sm font-semibold text-slate-600'>Hide anything under</span>
				<output className='font-display text-5xl font-extrabold tabular-nums tracking-tighter'>{limit}</output>
			</label>
			<input
				id={id}
				type='range'
				min={0}
				max={100}
				value={limit}
				onChange={(e) => setLimit(Number(e.target.value))}
				className='mt-3 h-11 w-full cursor-pointer touch-pan-y accent-[hsl(226_80%_50%)]'
			/>
			<ul className='mt-3'>
				{posts.map((p) => {
					const hide = p.score < limit;
					return (
						<motion.li
							key={p.score}
							animate={{ height: hide ? 36 : 92 }}
							initial={false}
							transition={{ type: 'spring', stiffness: 320, damping: 34 }}
							className='relative overflow-hidden border-t border-slate-300'
						>
							<p className={cn('absolute inset-x-0 top-0 flex h-9 items-center gap-4 text-sm text-slate-500 transition-opacity duration-200', !hide && 'opacity-0')} aria-hidden={!hide}>
								<span className='w-9 tabular-nums'>{p.score}</span>
								Muted: {p.why.toLowerCase()}
							</p>
							<div className={cn('flex gap-4 py-3 transition-opacity duration-200', hide && 'opacity-0')} aria-hidden={hide}>
								<span className='w-9 shrink-0 font-display text-xl font-extrabold tabular-nums leading-snug text-[hsl(226_80%_45%)]'>{p.score}</span>
								<span>
									<span className='line-clamp-2 text-[0.95rem] font-medium leading-snug'>{p.text}</span>
									<span className='mt-1 block text-sm text-slate-500'>{p.why}</span>
								</span>
							</div>
						</motion.li>
					);
				})}
			</ul>
			<p className='border-t border-slate-300 pt-4 text-sm font-medium text-slate-600' aria-live='polite'>
				{muted === 0 ? 'Nothing muted.' : `${muted} of ${posts.length} muted.`} <span className='font-normal text-slate-500'>Sample posts and scores.</span>
			</p>
		</div>
	);
}
