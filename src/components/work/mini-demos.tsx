'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Check, RotateCcw } from 'lucide-react';
import { ayat } from '@/data/al-faatiha';
import { cn } from '@/lib/utils';

const frame = 'flex h-[23rem] flex-col rounded-3xl p-5 sm:h-[25rem] sm:p-7';

/** Counts up to `max` while on screen. Jumps to the end when motion is reduced. */
function useSteps(max: number, ms: number) {
	const ref = useRef<HTMLDivElement>(null);
	const inView = useInView(ref, { amount: 0.5 });
	const reduced = useReducedMotion();
	const [step, setStep] = useState(0);

	useEffect(() => {
		if (reduced) return setStep(max);
		if (!inView || step >= max) return;
		const t = setTimeout(() => setStep((s) => s + 1), ms);
		return () => clearTimeout(t);
	}, [inView, step, max, ms, reduced]);

	return { ref, step, restart: () => setStep(reduced ? max : 0) };
}

const filled = [
	['Name', 'Sample Person'],
	['Years with TypeScript', '4'],
];

export function HuntlyDemo() {
	const { ref, step, restart } = useSteps(3, 900);
	const [answer, setAnswer] = useState<string>();
	const asking = step >= 3 && !answer;

	return (
		<div ref={ref} className={cn(frame, 'bg-[#ffdf70] text-black')}>
			<ul className='space-y-3'>
				{filled.map(([label, value], i) => (
					<li key={label} className='flex h-14 items-center justify-between gap-4 rounded-2xl border-[3px] border-black bg-white px-4'>
						<span className='text-sm font-semibold sm:text-base'>{label}</span>
						<span className={cn('flex items-center gap-2 font-bold transition-opacity duration-300', step <= i && 'opacity-0')}>
							{value}
							<Check className='h-5 w-5 text-green-700' strokeWidth={3.5} aria-label='checked' />
						</span>
					</li>
				))}
				<li className={cn('flex h-14 items-center justify-between gap-4 rounded-2xl border-[3px] border-black px-4 transition-colors duration-300', asking ? 'bg-[#bcd3ff]' : 'bg-white')}>
					<span className='text-sm font-semibold sm:text-base'>Notice period</span>
					{answer && (
						<span className='flex items-center gap-2 font-bold'>
							{answer}
							<Check className='h-5 w-5 text-green-700' strokeWidth={3.5} aria-label='checked' />
						</span>
					)}
				</li>
			</ul>
			<div className='mt-auto' aria-live='polite'>
				{asking && (
					<>
						<p className='font-bold'>Not on your resume. You tell me.</p>
						<div className='mt-3 grid grid-cols-3 gap-2.5 sm:gap-3'>
							{['None', '30 days', '60 days'].map((a) => (
								<button
									key={a}
									type='button'
									onClick={() => setAnswer(a)}
									className='h-11 whitespace-nowrap rounded-full border-[3px] border-black bg-white px-1 font-bold shadow-[3px_3px_0_#000] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none'
								>
									{a}
								</button>
							))}
						</div>
					</>
				)}
				{answer && (
					<div className='flex items-center justify-between gap-4'>
						<p className='font-bold'>All three checked. Ready to submit.</p>
						<button
							type='button'
							onClick={() => {
								setAnswer(undefined);
								restart();
							}}
							aria-label='Run the application again'
							className='grid h-11 w-11 shrink-0 place-items-center rounded-full border-[3px] border-black bg-white'
						>
							<RotateCcw className='h-4 w-4' strokeWidth={3} />
						</button>
					</div>
				)}
				{step < 3 && <p className='font-bold'>Filling in the form…</p>}
			</div>
		</div>
	);
}

const tracks = [
	{ id: 'DSA', goal: '3 problems' },
	{ id: 'LLD', goal: '1 machine-coding task' },
	{ id: 'HLD', goal: '1 assessment' },
];
// Sample history: which of the 34 earlier days met every goal.
const history = '0110111011110111101111101111011111'.split('').map(Number);

export function OptimusDemo() {
	const [done, setDone] = useState<string[]>(['DSA']);
	const green = done.length === tracks.length;

	return (
		<div className={cn(frame, 'border border-white/10 bg-[#12101f]')}>
			<div className='grid grid-cols-7 gap-1.5 sm:gap-2' aria-hidden>
				{history.map((met, i) => (
					<span key={i} className={cn('h-4 rounded sm:h-[1.15rem]', met ? 'bg-emerald-500/60' : 'bg-white/10')} />
				))}
				<motion.span
					animate={{ scale: green ? [1, 1.5, 1] : 1 }}
					transition={{ duration: 0.45 }}
					className={cn('h-4 rounded ring-2 ring-white transition-colors duration-300 sm:h-[1.15rem]', green ? 'bg-emerald-400' : 'bg-white/10')}
				/>
			</div>
			<p className='mt-4 text-sm font-semibold text-slate-300' aria-live='polite'>
				{green ? 'Today is green.' : `${tracks.length - done.length} to go before today turns green.`}
			</p>
			<ul className='mt-auto space-y-2'>
				{tracks.map(({ id, goal }) => {
					const on = done.includes(id);
					return (
						<li key={id}>
							<button
								type='button'
								aria-pressed={on}
								onClick={() => setDone((d) => (on ? d.filter((x) => x !== id) : [...d, id]))}
								className='flex h-12 w-full items-center gap-4 rounded-xl bg-white/[0.06] px-4 text-left transition-colors hover:bg-white/[0.12]'
							>
								<span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition-colors', on ? 'border-emerald-400 bg-emerald-400 text-black' : 'border-slate-500')}>
									{on && <Check className='h-3.5 w-3.5' strokeWidth={4} />}
								</span>
								<span className='w-10 font-bold'>{id}</span>
								<span className='truncate text-sm text-slate-400'>{goal}</span>
							</button>
						</li>
					);
				})}
			</ul>
		</div>
	);
}

// x and y are percentages of the drawing. `via` is the route of nodes from "You".
const people = [
	{ id: 'gf', x: 50, y: 12, label: 'Grandfather', ur: 'دادا', via: ['you', 'f', 'gf'] },
	{ id: 'f', x: 18, y: 50, label: 'Father', ur: 'والد', via: ['you', 'f'] },
	{ id: 'u', x: 50, y: 50, label: 'Uncle', ur: 'چچا', via: ['you', 'f', 'gf', 'u'] },
	{ id: 'a', x: 82, y: 50, label: 'Aunt', ur: 'پھوپھی', via: ['you', 'f', 'gf', 'a'] },
	{ id: 'you', x: 18, y: 88, label: 'You', ur: 'آپ', via: ['you'] },
	{ id: 'c', x: 82, y: 88, label: 'Cousin', ur: 'کزن', via: ['you', 'f', 'gf', 'a', 'c'] },
];
const links = [
	['gf', 'f'],
	['gf', 'u'],
	['gf', 'a'],
	['f', 'you'],
	['a', 'c'],
];
const sentences: Record<string, string> = {
	gf: 'Your father’s father',
	f: 'Your father',
	u: 'Your father’s younger brother',
	a: 'Your father’s sister',
	you: 'Tap someone to see how you’re related',
	c: 'Your father’s sister’s child',
};
const person = (id: string) => people.find((p) => p.id === id)!;

export function FamilyTreeDemo() {
	const [picked, setPicked] = useState('u');
	const { via, ur } = person(picked);
	const onRoute = ([a, b]: string[]) => via.some((id, i) => (id === a && via[i + 1] === b) || (id === b && via[i + 1] === a));

	return (
		<div className={cn(frame, 'bg-[#e9f5ee] text-emerald-950')}>
			<div className='relative flex-1'>
				<svg viewBox='0 0 100 100' preserveAspectRatio='none' className='absolute inset-0 h-full w-full' fill='none' aria-hidden>
					{[...links].sort((a, b) => Number(onRoute(a)) - Number(onRoute(b))).map((l) => {
						const [a, b] = l.map(person);
						return (
							<path
								key={l.join()}
								d={`M${a.x} ${a.y}V${(a.y + b.y) / 2}H${b.x}V${b.y}`}
								vectorEffect='non-scaling-stroke'
								strokeLinejoin='round'
								className='transition-colors duration-300'
								stroke={onRoute(l) ? '#047857' : '#b4d3c2'}
								strokeWidth={onRoute(l) ? 4 : 2}
							/>
						);
					})}
				</svg>
				{people.map((p) => (
					<button
						key={p.id}
						type='button'
						aria-pressed={picked === p.id}
						onClick={() => setPicked(p.id)}
						style={{ left: `${p.x}%`, top: `${p.y}%` }}
						className={cn(
							'absolute h-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 px-3 text-sm font-bold transition-colors duration-300 sm:px-4',
							picked === p.id ? 'border-emerald-700 bg-emerald-700 text-white' : via.includes(p.id) ? 'border-emerald-700 bg-white' : 'border-[#b4d3c2] bg-white hover:border-emerald-700',
						)}
					>
						{p.label}
					</button>
				))}
			</div>
			<p className='mt-5 flex h-9 items-center justify-between gap-4 text-sm font-semibold sm:text-base' aria-live='polite'>
				{sentences[picked]}
				<span lang='ur' dir='rtl' className='text-2xl leading-none'>
					{ur}
				</span>
			</p>
		</div>
	);
}

const words = ayat.flatMap((ayah, a) => ayah.map((text) => ({ text, a })));

export function QuranDemo() {
	const { ref, step, restart } = useSteps(words.length, 750);
	const current = Math.min(step, words.length - 1);
	const finished = step >= words.length;

	return (
		<div ref={ref} className={cn(frame, 'bg-[#f7f4ec] text-stone-900')}>
			<p className='text-sm font-semibold text-stone-600'>Al-Faatiha, ayah {words[current].a + 1}</p>
			<div lang='ar' dir='rtl' className='my-auto space-y-5 text-[1.7rem] leading-[1.9] sm:text-4xl sm:leading-[1.8]'>
				{ayat.map((ayah, a) => (
					<p key={a}>
						{ayah.map((text, w) => {
							const i = a * ayat[0].length + w;
							return (
								<span key={i}>
									<span className={cn('rounded-lg px-1 transition-colors duration-300', !finished && i === step ? 'bg-amber-300' : i < step ? 'text-stone-900' : 'text-stone-400')}>{text}</span>{' '}
								</span>
							);
						})}
					</p>
				))}
			</div>
			<div className='flex h-11 items-center justify-between gap-4 text-sm font-medium text-stone-600'>
				<span>{finished ? 'Open the site to try your own voice.' : 'Following along…'}</span>
				{finished && (
					<button type='button' onClick={restart} aria-label='Play the recitation tracking again' className='grid h-11 w-11 place-items-center rounded-full bg-stone-900 text-white'>
						<RotateCcw className='h-4 w-4' />
					</button>
				)}
			</div>
		</div>
	);
}
