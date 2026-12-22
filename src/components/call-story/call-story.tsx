'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { chapters, metrics, pipeline } from './chapters';
import type { CallScene, FrameInfo, Metric } from './scene';

const HOLD = 0.6;
const SPAN = chapters.length - 1 + HOLD;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Opacity of a chapter's copy at a given point in the story. */
function presence(chapter: number, index: number) {
	const enter = index === 0 ? 1 : clamp((chapter - (index - 0.16)) / 0.14);
	const leave = index === chapters.length - 1 ? 1 : 1 - clamp((chapter - (index + HOLD)) / 0.14);
	return Math.min(enter, leave);
}

export default function CallStory() {
	const section = useRef<HTMLElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const scene = useRef<CallScene | null>(null);
	const copy = useRef<(HTMLDivElement | null)[]>([]);
	const ticks = useRef<(HTMLSpanElement | null)[]>([]);
	const labels = useRef<(HTMLLIElement | null)[]>([]);
	const count = useRef<HTMLSpanElement>(null);
	const score = useRef<HTMLSpanElement>(null);
	const scrim = useRef<HTMLDivElement>(null);
	const metricRef = useRef<Metric>('tools');
	const [metric, setMetric] = useState<Metric>('tools');
	const [ready, setReady] = useState(false);

	const progress = () => {
		const el = section.current;
		if (!el) return 0;
		const rect = el.getBoundingClientRect();
		return clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
	};

	// Copy, counters and labels are written straight to the DOM each frame.
	const paint = (info: Pick<FrameInfo, 'chapter' | 'grow' | 'fix'> & Partial<FrameInfo>) => {
		chapters.forEach((_, i) => {
			const el = copy.current[i];
			if (el) {
				const v = presence(info.chapter, i);
				el.style.opacity = String(v);
				el.style.transform = `translate3d(0, ${(info.chapter < i ? 1 : -1) * (1 - v) * 22}px, 0)`;
				el.style.visibility = v < 0.01 ? 'hidden' : 'visible';
			}
			const tick = ticks.current[i];
			if (tick) tick.style.transform = `scaleX(${clamp((info.chapter - i) / (i === chapters.length - 1 ? HOLD : 1))})`;
		});
		// The pipeline spans the full width, so the side scrim steps aside for it.
		if (scrim.current) scrim.current.style.opacity = String(1 - clamp((info.chapter - 0.7) / 0.25) * (1 - clamp((info.chapter - 1.6) / 0.25)));
		if (count.current) {
			const n = info.grow >= 0.999 ? 100000 : Math.max(1, Math.round(Math.pow(100000, info.grow)));
			count.current.textContent = n.toLocaleString('en-US');
		}
		if (score.current) {
			const m = metrics[metricRef.current];
			const done = info.fix > 0.985;
			score.current.textContent = done ? m.shown : `${Math.round(m.before + (m.after - m.before) * info.fix)}%`;
		}
		if (info.labels) {
			info.labels.forEach((p, i) => {
				const el = labels.current[i];
				if (!el) return;
				el.style.opacity = String(info.labelOpacity ?? 0);
				el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(${info.vertical ? '0, -50%' : '-50%, 0'})`;
				el.style.textAlign = info.vertical ? 'left' : 'center';
			});
		}
	};

	useEffect(() => {
		const el = section.current;
		if (!el || !canvas.current) return;
		let live = true;
		let visible = false;
		let loading = false;
		let fallback: (() => void) | null = null;

		const load = async () => {
			loading = true;
			try {
				const { CallScene } = await import('./scene');
				if (!live || !canvas.current) return;
				scene.current = new CallScene({ canvas: canvas.current, progress, onFrame: paint });
				scene.current.setMetric(metricRef.current);
				if (visible) scene.current.start();
				setReady(true);
			} catch {
				// No WebGL: the story still reads as scroll-driven copy.
				fallback = () => {
					const chapter = progress() * SPAN;
					paint({ chapter, grow: clamp((chapter - 1.66) / 0.36), fix: clamp((chapter - 3.72) / 0.72) });
				};
				window.addEventListener('scroll', fallback, { passive: true });
				fallback();
			}
		};

		const near = new IntersectionObserver(([e]) => e.isIntersecting && !loading && load(), { rootMargin: '120% 0px' });
		const inside = new IntersectionObserver(([e]) => {
			visible = e.isIntersecting;
			if (visible) scene.current?.start();
			else scene.current?.stop();
		});
		near.observe(el);
		inside.observe(el);
		return () => {
			live = false;
			near.disconnect();
			inside.disconnect();
			if (fallback) window.removeEventListener('scroll', fallback);
			scene.current?.dispose();
			scene.current = null;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const choose = (m: Metric) => {
		metricRef.current = m;
		setMetric(m);
		scene.current?.setMetric(m);
	};

	const goTo = (i: number) => {
		const el = section.current;
		if (!el) return;
		const top = el.getBoundingClientRect().top + window.scrollY;
		window.scrollTo({ top: top + ((i + 0.3) / SPAN) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
	};

	return (
		<section ref={section} id='story' aria-label='The story of a call' className='relative bg-background' style={{ height: `${chapters.length * 118}svh` }}>
			<div className='sticky top-0 h-svh w-full overflow-clip'>
				<div className={cn('absolute inset-0 transition-opacity duration-1000', ready ? 'opacity-100' : 'opacity-0')}>
					<canvas ref={canvas} aria-hidden className='h-full w-full touch-pan-y' />
				</div>

				{/* Keeps copy readable over bright cubes */}
				<div aria-hidden className='pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-background via-background/85 to-transparent lg:hidden' />
				<div ref={scrim} aria-hidden className='pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 bg-gradient-to-r from-background via-background/75 via-60% to-transparent lg:block' />
				<div aria-hidden className='pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background to-transparent' />

				{/* Pipeline labels, pinned to the 3D stages */}
				<ul aria-label='Pipeline stages' className='pointer-events-none absolute left-0 top-0'>
					{pipeline.map((s, i) => (
						<li key={s.name} ref={(el) => { labels.current[i] = el; }} className='absolute left-0 top-0 w-max opacity-0'>
							<span className='block font-display text-base font-bold leading-tight tracking-tight lg:text-xl'>{s.name}</span>
							<span className='block font-mono text-[11px] leading-snug text-muted-foreground lg:text-xs'>{s.detail}</span>
						</li>
					))}
				</ul>

				<div className='pointer-events-none container relative mx-auto h-full max-w-7xl px-6'>
					{chapters.map((c, i) => {
						const across = i === 1;
						return (
							<div
								key={c.id}
								ref={(el) => { copy.current[i] = el; }}
								style={{ opacity: i === 0 ? 1 : 0 }}
								className={cn(
									'absolute inset-x-6 bottom-20 will-change-transform short:max-lg:bottom-16 rail:left-16 lg:bottom-auto',
									across
										? 'lg:top-28 lg:grid lg:grid-cols-2 lg:items-end lg:gap-16'
										: 'lg:right-auto lg:top-1/2 lg:w-[29rem] lg:-translate-y-1/2'
								)}
							>
								<div className={across ? undefined : 'lg:-translate-y-1/2'}>
									<h2 className='font-display text-[2.75rem] font-extrabold uppercase leading-[0.9] tracking-tighter text-balance short:max-lg:text-[2.1rem] sm:text-6xl lg:text-7xl'>
										{c.id === 'one-day' ? (
											<>
												<span ref={count} className='tabular-nums text-brand'>100,000</span>
												<br /> a day
											</>
										) : (
											c.title
										)}
									</h2>
									{!across && <Body chapter={c} />}
									{c.id === 'training' && (
										<div className='pointer-events-auto mt-5 short:max-lg:mt-3 lg:mt-8'>
											<div role='group' aria-label='Benchmark' className='flex gap-2'>
												{(Object.keys(metrics) as Metric[]).map((m) => (
													<button
														key={m}
														type='button'
														aria-pressed={metric === m}
														onClick={() => choose(m)}
														className={cn(
															'min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors duration-300',
															metric === m
																? 'border-brand bg-brand text-brand-foreground'
																: 'border-white/15 text-muted-foreground hover:border-white/40 hover:text-foreground'
														)}
													>
														{metrics[m].label}
													</button>
												))}
											</div>
											<p className='mt-4 flex items-baseline gap-3 short:max-lg:mt-2 lg:mt-6'>
												<span className='font-display text-2xl font-bold tracking-tight text-muted-foreground lg:text-3xl'>~{metrics[metric].before}%</span>
												<span aria-hidden className='h-px w-8 self-center bg-white/30' />
												<span className='sr-only'>to</span>
												<span ref={score} className='font-display text-5xl font-extrabold tabular-nums tracking-tighter lg:text-7xl'>{metrics[metric].shown}</span>
												<span className='font-mono text-xs text-muted-foreground'>{metrics[metric].method}</span>
											</p>
										</div>
									)}
									{c.id === 'legal' && (
										<Link
											href='/senior-software-engineer-samora-ai'
											className='pointer-events-auto mt-5 short:max-lg:mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-foreground underline decoration-brand decoration-2 underline-offset-8 transition-colors hover:text-brand lg:mt-8'
										>
											Read the full Samora story <ArrowUpRight className='h-4 w-4' />
										</Link>
									)}
								</div>
								{across && <Body chapter={c} />}
							</div>
						);
					})}

					<nav aria-label='Story chapters' className='pointer-events-auto absolute inset-x-6 bottom-4 flex items-center gap-1.5 short:max-lg:bottom-2 rail:left-16 lg:bottom-8 lg:right-auto lg:w-[29rem]'>
						{chapters.map((c, i) => (
							<button key={c.id} type='button' onClick={() => goTo(i)} aria-label={c.title} className='group flex h-11 flex-1 items-center'>
								<span className='relative block h-[3px] w-full overflow-hidden rounded-full bg-white/15 transition-colors group-hover:bg-white/35'>
									<span ref={(el) => { ticks.current[i] = el; }} className='absolute inset-0 origin-left scale-x-0 bg-brand' />
								</span>
							</button>
						))}
						<Link href='#projects' className='ml-3 flex h-11 shrink-0 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'>
							Skip
						</Link>
					</nav>
				</div>
			</div>
		</section>
	);
}

function Body({ chapter }: { chapter: (typeof chapters)[number] }) {
	return (
		<div>
			<p className='mt-4 max-w-[34rem] text-base leading-relaxed text-slate-300 text-pretty short:max-lg:mt-3 short:max-lg:text-[0.94rem] short:max-lg:leading-normal lg:mt-6 lg:text-lg'>{chapter.body}</p>
			{chapter.note && <p className='mt-3 text-sm text-muted-foreground short:max-lg:mt-2'>{chapter.note}</p>}
		</div>
	);
}
