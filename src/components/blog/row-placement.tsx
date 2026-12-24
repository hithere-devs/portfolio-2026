'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

/** Where each child would like to sit: right under its parents. One unit is one person wide. */
const wanted = [1, 1.3, 1.6, 1.9, 4.6, 4.9, 7.4];

function pushRight(goal: number[]) {
	const placed: number[] = [];
	goal.forEach((g, i) => placed.push(i ? Math.max(g, placed[i - 1] + 1) : g));
	return placed;
}

/** Pool adjacent violators: colliding neighbours merge into a block centred on what its members wanted. */
function leastSquares(goal: number[]) {
	const blocks: { sum: number; size: number }[] = [];
	goal.forEach((g, i) => {
		blocks.push({ sum: g - i, size: 1 });
		while (blocks.length > 1) {
			const [a, b] = blocks.slice(-2);
			if (a.sum / a.size <= b.sum / b.size) break;
			blocks.splice(-2, 2, { sum: a.sum + b.sum, size: a.size + b.size });
		}
	});
	return blocks.flatMap((b) => Array<number>(b.size).fill(b.sum / b.size)).map((x, i) => x + i);
}

const methods = [
	{ label: 'Push right', at: pushRight(wanted) },
	{ label: 'Share the space', at: leastSquares(wanted) },
];

const px = (x: number) => 40 + x * 80;

export default function RowPlacement() {
	const [picked, setPicked] = useState(0);
	const { at } = methods[picked];
	const average = at.reduce((sum, x, i) => sum + Math.abs(x - wanted[i]), 0) / at.length;

	return (
		<div className='rounded-3xl bg-[#e9f5ee] p-5 text-emerald-950 sm:p-8'>
			<div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-3'>
				<div className='flex gap-2'>
					{methods.map((m, i) => (
						<button
							key={m.label}
							type='button'
							aria-pressed={picked === i}
							onClick={() => setPicked(i)}
							className={cn('h-11 rounded-full px-4 text-sm font-bold transition-colors sm:px-5 sm:text-base', picked === i ? 'bg-emerald-700 text-white' : 'bg-white hover:bg-emerald-100')}
						>
							{m.label}
						</button>
					))}
				</div>
				<p className='text-sm font-semibold tabular-nums sm:text-base' aria-live='polite'>
					Average distance: {average.toFixed(2)} widths
				</p>
			</div>
			<svg viewBox='0 0 720 210' className='mt-6 w-full' role='img' aria-label={`Seven children placed in a row using “${methods[picked].label}”`}>
				{wanted.map((x, i) => (
					<g key={i}>
						<motion.line
							x1={px(x)}
							y1={30}
							initial={false}
							animate={{ x2: px(at[i]) }}
							y2={150}
							transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
							stroke='#047857'
							strokeWidth={3}
							opacity={0.45}
						/>
						<circle cx={px(x)} cy={30} r={7} fill='#047857' />
					</g>
				))}
				{wanted.map((_, i) => (
					<motion.circle key={i} initial={false} animate={{ cx: px(at[i]) }} cy={160} r={34} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} fill='#fff' stroke='#047857' strokeWidth={4} />
				))}
			</svg>
		</div>
	);
}
