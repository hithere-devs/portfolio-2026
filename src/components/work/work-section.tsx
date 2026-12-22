'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { projectsData } from '@/data/projects';
import { cn } from '@/lib/utils';
import ClientSqlDemo from './clientsql-demo';
import MutefeedDemo from './mutefeed-demo';

const demos = [ClientSqlDemo, MutefeedDemo];

const getDomain = (link: string) => new URL(link).hostname.replace(/^www\./, '');

export default function WorkSection() {
	return (
		<section className='container mx-auto max-w-7xl px-6 rail:pl-16 py-20 lg:py-32'>
			<div className='lg:flex lg:items-end lg:justify-between lg:gap-16'>
				<h2 className='font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-tighter md:text-7xl lg:text-8xl'>
					Built <span className='text-brand'>solo</span>
				</h2>
				<p className='mt-5 max-w-md text-lg leading-relaxed text-muted-foreground text-pretty lg:mt-0'>
					Two products I designed, wrote and shipped on my own. Both demos work, so try them.
				</p>
			</div>

			<div className='mt-14 space-y-24 lg:mt-24 lg:space-y-40'>
				{projectsData.featured.map((project, i) => {
					const Demo = demos[i];
					return (
						<article key={project.title} className='grid items-center gap-8 lg:grid-cols-12 lg:gap-16'>
							<motion.div
								initial={{ y: 40 }}
								whileInView={{ y: 0 }}
								transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
								viewport={{ once: true, margin: '-10%' }}
								className={cn('lg:col-span-5', i % 2 === 1 && 'lg:order-2')}
							>
								<h3 className='font-display text-4xl font-extrabold tracking-tighter md:text-6xl'>{project.title}</h3>
								<p className='mt-5 text-lg leading-relaxed text-slate-300 text-pretty'>{project.description}</p>
								<p className='mt-4 text-sm text-muted-foreground'>{project.tag}</p>
								<div className='mt-6 flex flex-wrap gap-x-8'>
									{[project.link, project.source].filter(Boolean).map((href) => (
										<Link
											key={href}
											href={href!}
											target='_blank'
											rel='noopener noreferrer'
											className='group inline-flex min-h-11 items-center gap-1.5 font-semibold underline decoration-brand decoration-2 underline-offset-8 transition-colors hover:text-brand'
										>
											{href === project.source ? 'Source' : getDomain(href!)}
											<ArrowUpRight className='h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5' />
										</Link>
									))}
								</div>
							</motion.div>
							<motion.div
								initial={{ y: 80, rotateX: 14 }}
								whileInView={{ y: 0, rotateX: 0 }}
								transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
								viewport={{ once: true, margin: '-10%' }}
								style={{ transformPerspective: 1400, transformOrigin: '50% 100%' }}
								className='min-w-0 lg:col-span-7'
							>
								<Demo />
							</motion.div>
						</article>
					);
				})}
			</div>

			<ul className='mt-24 lg:mt-40'>
				{projectsData.past.map((project) => (
					<li key={project.title} className='border-t border-white/10 last:border-b'>
						<Link
							href={project.link}
							target='_blank'
							rel='noopener noreferrer'
							className='group grid grid-cols-[1fr_auto] items-center gap-x-6 py-5 transition-colors hover:text-brand sm:grid-cols-[14rem_1fr_auto] lg:py-6'
						>
							<span className='font-display text-xl font-bold tracking-tight lg:text-2xl'>{project.title}</span>
							<span className='col-start-1 row-start-2 text-muted-foreground sm:col-start-2 sm:row-start-1'>{project.description}</span>
							<ArrowUpRight className='row-span-2 h-5 w-5 text-muted-foreground transition-all duration-300 group-hover:rotate-45 group-hover:text-brand sm:row-span-1' />
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}
