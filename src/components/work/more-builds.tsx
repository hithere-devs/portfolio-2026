'use client';

import { motion } from 'framer-motion';
import { projectsData } from '@/data/projects';
import { FamilyTreeDemo, HuntlyDemo, OptimusDemo, QuranDemo } from './mini-demos';
import ProjectLink, { PostLink } from './project-link';

// Same order as projectsData.more.
const demos = [HuntlyDemo, OptimusDemo, FamilyTreeDemo, QuranDemo];

export default function MoreBuilds() {
	return (
		<div className='mt-28 lg:mt-48'>
			<h3 className='font-display text-4xl font-extrabold tracking-tighter md:text-6xl'>Four more to try</h3>
			<p className='mt-4 max-w-md text-lg leading-relaxed text-muted-foreground text-pretty'>Two with Ayan Mansuri, two on my own.</p>
			<div className='mt-12 grid gap-x-10 gap-y-16 md:grid-cols-2 lg:mt-16 lg:gap-x-16 lg:gap-y-24'>
				{projectsData.more.map((project, i) => {
					const Demo = demos[i];
					return (
						<motion.article
							key={project.title}
							initial={{ y: 60 }}
							whileInView={{ y: 0 }}
							transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: (i % 2) * 0.08 }}
							viewport={{ once: true, margin: '-10%' }}
							className='min-w-0'
						>
							<Demo />
							<h4 className='mt-7 font-display text-2xl font-extrabold tracking-tight md:text-3xl'>{project.title}</h4>
							<p className='mt-3 leading-relaxed text-slate-300 text-pretty lg:text-lg'>{project.description}</p>
							<p className='mt-3 text-sm text-muted-foreground'>
								{project.credit}
								{project.note && `. ${project.note}.`}
							</p>
							<div className='mt-3 flex flex-wrap gap-x-8'>
								{project.post && <PostLink slug={project.post} label={project.title === 'Optimus Code' ? 'How I made its ad' : undefined} />}
								{project.link && <ProjectLink href={project.link} />}
								{project.source && <ProjectLink href={project.source} label='Source' />}
							</div>
						</motion.article>
					);
				})}
			</div>
		</div>
	);
}
