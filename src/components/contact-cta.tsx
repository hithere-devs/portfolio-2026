'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CONTACT_INFO } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { CallScene } from './call-story/scene';

export default function ContactCTA() {
	const section = useRef<HTMLElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const [ready, setReady] = useState(false);

	useEffect(() => {
		const el = section.current;
		if (!el) return;
		let scene: CallScene | null = null;
		let live = true;
		let visible = false;
		let loading = false;

		const observer = new IntersectionObserver(
			async ([entry]) => {
				visible = entry.isIntersecting;
				if (scene) return visible ? scene.start() : scene.stop();
				if (!visible || loading) return;
				loading = true;
				try {
					const { CallScene } = await import('./call-story/scene');
					if (!live || !canvas.current) return;
					scene = new CallScene({ canvas: canvas.current, progress: () => 0, mode: 'call' });
					if (visible) scene.start();
					setReady(true);
				} catch {
					// No WebGL: the copy stands on its own.
				}
			},
			{ rootMargin: '30% 0px' }
		);
		observer.observe(el);
		return () => {
			live = false;
			observer.disconnect();
			scene?.dispose();
		};
	}, []);

	return (
		<section ref={section} id='contact' className='relative flex min-h-[max(92svh,47rem)] items-end overflow-clip pb-24 pt-40 lg:min-h-[92svh] lg:items-center lg:pb-32'>
			<div className={cn('absolute inset-0 transition-opacity duration-1000', ready ? 'opacity-100' : 'opacity-0')}>
				<canvas ref={canvas} aria-hidden className='h-full w-full touch-pan-y' />
			</div>
			<div aria-hidden className='pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background to-transparent' />
			<div aria-hidden className='pointer-events-none absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-background via-background/90 via-60% to-transparent lg:inset-y-0 lg:right-auto lg:h-auto lg:w-[62%] lg:bg-gradient-to-r lg:via-background/80 lg:via-55%' />

			<div className='pointer-events-none container relative mx-auto max-w-7xl px-6 rail:pl-16'>
				<h2 className='font-display text-6xl font-extrabold uppercase leading-[0.88] tracking-tighter sm:text-7xl lg:text-9xl'>
					One more <br />
					<span className='text-brand'>call</span>
				</h2>
				<p className='mt-6 max-w-md text-lg leading-relaxed text-slate-300 text-pretty lg:text-xl'>
					I’m open to founding engineer and AI engineering roles. If you’re building something that has to work on its worst day, let’s talk.
				</p>
				<div className='pointer-events-auto mt-8 flex flex-wrap items-center gap-x-6 gap-y-3'>
					<Button asChild size='lg' className='h-14 rounded-full bg-brand px-8 text-lg font-semibold text-brand-foreground hover:bg-brand/90'>
						<Link href={CONTACT_INFO.calendly} target='_blank' rel='noopener noreferrer'>
							<Calendar className='mr-2 h-5 w-5' />
							Book a call
						</Link>
					</Button>
					<div className='flex flex-wrap gap-x-6'>
						<a href={`mailto:${CONTACT_INFO.email}`} className='inline-flex min-h-11 items-center font-semibold underline decoration-brand decoration-2 underline-offset-8 transition-colors hover:text-brand'>
							{CONTACT_INFO.email}
						</a>
						<Link href={CONTACT_INFO.resume} target='_blank' rel='noopener noreferrer' className='inline-flex min-h-11 items-center gap-1.5 font-semibold underline decoration-brand decoration-2 underline-offset-8 transition-colors hover:text-brand'>
							Résumé <ArrowUpRight className='h-4 w-4' />
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
}
