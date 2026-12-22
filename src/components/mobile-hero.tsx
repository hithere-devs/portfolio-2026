'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Calendar } from 'lucide-react';
import ProfileImage from '@/app/new.png';
import { socialLinks } from '@/data/social-links';
import { CONTACT_INFO } from '@/lib/constants';

/** Phone landing. Same identity as the desktop hero, built for one screen. */
export default function MobileHero() {
	const ref = useRef<HTMLElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
	const back = useTransform(scrollYProgress, [0, 1], ['0%', '90%']);
	const portrait = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
	const front = useTransform(scrollYProgress, [0, 1], ['0%', '-60%']);

	return (
		<section ref={ref} className='relative flex min-h-svh flex-col overflow-clip pt-[4.75rem]'>
			<div aria-hidden className='pointer-events-none absolute left-1/2 top-[22%] h-[90vw] w-[90vw] -translate-x-1/2 rounded-full bg-brand/20 blur-[90px]' />

			<div className='relative min-h-[17rem] flex-1'>
				<h1 className='contents font-display font-extrabold uppercase tracking-tighter'>
					<motion.span
						style={{ y: back }}
						className='absolute inset-x-0 top-[14%] z-0 block text-center text-[16.6vw] leading-[0.8] text-foreground/20 animate-in fade-in zoom-in-75 duration-1000'
					>
						Full stack
					</motion.span>{' '}
					<motion.span
						style={{ y: front }}
						className='absolute inset-x-0 bottom-0 z-20 block text-center text-[16.6vw] leading-[0.8] text-foreground animate-in fade-in slide-in-from-bottom-8 duration-1000'
					>
						Developer
					</motion.span>
				</h1>
				<motion.div style={{ y: portrait }} className='absolute inset-x-0 bottom-0 top-0 z-10'>
					<Image
						src={ProfileImage}
						alt='Azhar Mahmood'
						fill
						priority
						className='origin-bottom scale-[1.16] object-contain object-bottom'
					/>
					<div className='absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background to-transparent' />
				</motion.div>
			</div>

			<div className='relative z-30 bg-background px-6 pb-6 pt-7'>
				<p className='font-display text-[1.7rem] font-bold leading-[1.1] tracking-tight text-balance'>
					I’m Azhar. I build <span className='text-brand'>voice AI agents</span> at{' '}
					<a href='https://samora.ai' target='_blank' rel='noopener noreferrer' className='whitespace-nowrap'>
						Samora AI (YC W26)
					</a>
				</p>
				<p className='mt-3 text-muted-foreground'>Open to founding engineer roles.</p>

				<div className='mt-5 grid grid-cols-2 gap-3'>
					<Link
						href={CONTACT_INFO.calendly}
						target='_blank'
						rel='noopener noreferrer'
						className='flex h-14 items-center justify-center gap-2 rounded-full bg-brand font-semibold text-brand-foreground transition-transform active:scale-95'
					>
						<Calendar className='h-4 w-4' /> Book a call
					</Link>
					<Link
						href={CONTACT_INFO.resume}
						target='_blank'
						rel='noopener noreferrer'
						className='flex h-14 items-center justify-center gap-1.5 rounded-full bg-foreground font-semibold text-background transition-transform active:scale-95'
					>
						View resume <ArrowUpRight className='h-4 w-4' />
					</Link>
				</div>

				<ul className='-mx-3 mt-3 flex'>
					{socialLinks.map((s) => (
						<li key={s.name}>
							<Link href={s.url} target='_blank' rel='noopener noreferrer' aria-label={s.name} className='flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors active:text-foreground'>
								<s.icon className='h-5 w-5' />
							</Link>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
