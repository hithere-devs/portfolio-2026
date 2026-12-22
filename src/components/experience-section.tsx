'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { companies } from '@/data/companies';
import { Company } from '@/types';

const main = companies.filter((c) => c.highlights);
const earlier = companies.filter((c) => !c.highlights);

export default function ExperienceSection() {
	return (
		<section className='container mx-auto max-w-7xl px-6 rail:pl-16 py-20 lg:py-32'>
			<h2 className='font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-tighter md:text-7xl lg:text-8xl'>Experience</h2>

			<div className='mt-14 lg:mt-24'>
				{main.map((company, i) => (
					<Role key={company.slug} company={company} figure={figures[i]} />
				))}
			</div>

			<div className='border-t border-white/10 pt-10 lg:grid lg:grid-cols-12 lg:gap-16'>
				<h3 className='font-display text-2xl font-bold tracking-tight lg:col-span-5'>Before that</h3>
				<ul className='mt-4 lg:col-span-7 lg:mt-0'>
					{earlier.map((c) => (
						<li key={c.slug}>
							<Link href={`/${c.slug}`} className='group flex min-h-14 items-center gap-4 py-2 transition-colors hover:text-brand'>
								<span className='min-w-0 flex-1'>
									<span className='font-semibold'>{c.name}</span>
									<span className='block text-muted-foreground sm:ml-3 sm:inline'>{c.role}</span>
								</span>
								<span className='shrink-0 text-sm tabular-nums text-muted-foreground'>{c.period}</span>
								<ArrowUpRight className='h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:rotate-45 group-hover:text-brand' />
							</Link>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

function Role({ company, figure }: { company: Company; figure: React.ReactNode }) {
	return (
		<article className='grid gap-8 border-t border-white/10 py-12 lg:grid-cols-12 lg:gap-16 lg:py-20'>
			<div className='lg:col-span-5'>
				<div className='lg:sticky lg:top-28'>
					<div className='flex items-center gap-4'>
						<span className='grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-2'>
							<Image src={company.logo} alt='' width={64} height={64} className='h-full w-full object-contain' />
						</span>
						<p className='text-muted-foreground'>{company.period}</p>
					</div>
					<h3 className='mt-5 font-display text-4xl font-extrabold tracking-tighter md:text-6xl'>{company.name}</h3>
					<p className='mt-2 text-xl text-slate-300'>{company.role}</p>
				</div>
			</div>
			<div className='lg:col-span-7'>
				{figure}
				<p className='mt-8 text-xl leading-relaxed text-pretty'>{company.description}</p>
				<ul className='mt-6 space-y-3 text-muted-foreground'>
					{company.highlights?.map((h) => (
						<li key={h} className='relative pl-6 leading-relaxed text-pretty'>
							<span aria-hidden className='absolute left-0 top-[0.6em] h-2 w-2 rounded-[2px] bg-brand' />
							{h}
						</li>
					))}
				</ul>
				<Link
					href={`/${company.slug}`}
					className='group mt-6 inline-flex min-h-11 items-center gap-1.5 font-semibold underline decoration-brand decoration-2 underline-offset-8 transition-colors hover:text-brand'
				>
					Read the case study
					<ArrowUpRight className='h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5' />
				</Link>
			</div>
		</article>
	);
}

function Big({ value, label }: { value: string; label: string }) {
	return (
		<p>
			<span className='block font-display text-6xl font-extrabold leading-none tracking-tighter text-brand sm:text-8xl lg:text-9xl'>{value}</span>
			<span className='mt-3 block text-muted-foreground'>{label}</span>
		</p>
	);
}

/** Both bars run at the same clock, one second for every twenty in production. */
function Race() {
	const ref = useRef<HTMLDivElement>(null);
	const seen = useInView(ref, { once: true, margin: '-20%' });
	const rows = [
		{ label: 'Before', seconds: 120, bar: 'bg-white/25', text: 'text-muted-foreground' },
		{ label: 'After', seconds: 8, bar: 'bg-brand', text: 'text-brand' },
	];
	return (
		<div ref={ref} className='space-y-5'>
			{rows.map((r) => (
				<div key={r.label}>
					<p className='flex items-baseline justify-between'>
						<span className='text-muted-foreground'>{r.label}</span>
						<span className={`font-display text-4xl font-extrabold tabular-nums tracking-tighter sm:text-6xl ${r.text}`}>{r.seconds}s</span>
					</p>
					<div className='mt-2 h-4 overflow-hidden rounded-[4px] bg-white/5'>
						<motion.div
							className={`h-full origin-left rounded-[4px] ${r.bar}`}
							style={{ width: `${(r.seconds / 120) * 100}%` }}
							initial={{ scaleX: 0 }}
							animate={{ scaleX: seen ? 1 : 0 }}
							transition={{ duration: r.seconds / 20, ease: 'linear' }}
						/>
					</div>
				</div>
			))}
		</div>
	);
}

const figures = [
	<Big key='samora' value='100K+' label='calls a day, from an empty repository' />,
	<Big key='reachinbox' value='1M+' label='emails per user, every day' />,
	<Race key='openinapp' />,
];
