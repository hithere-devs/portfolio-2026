import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Footer from '@/components/footer';
import Nav from '@/components/nav';
import PostCard from '@/components/blog/post-card';
import PostHero from '@/components/blog/post-hero';
import ReadingGuide from '@/components/blog/reading-guide';
import ProjectLink from '@/components/work/project-link';
import { blogPosts, getPostBySlug } from '@/data/blog';
import { CONTACT_INFO } from '@/lib/constants';
import ClientSql from '../posts/clientsql';
import FamilyTree from '../posts/family-tree';
import HowWeWalkedIntoYC from '../posts/how-we-walked-into-yc';
import Huntly from '../posts/huntly';
import Mutefeed from '../posts/mutefeed';
import OptimusCodeAd from '../posts/optimus-code-ad';
import QuranRecitationTracker from '../posts/quran-recitation-tracker';

const bodies: Record<string, React.ComponentType> = {
	clientsql: ClientSql,
	huntly: Huntly,
	mutefeed: Mutefeed,
	'family-tree': FamilyTree,
	'quran-recitation-tracker': QuranRecitationTracker,
	'optimus-code-ad': OptimusCodeAd,
	'how-we-walked-into-yc': HowWeWalkedIntoYC,
};

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
	return blogPosts.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
	const post = getPostBySlug(params.slug);
	if (!post) return {};
	const image = { url: `/blog/${post.slug}.jpg`, width: 1200, height: 630, alt: post.title };
	return {
		title: `${post.title} | Azhar Mahmood`,
		description: post.excerpt,
		alternates: { canonical: `/blog/${post.slug}` },
		openGraph: {
			type: 'article',
			title: post.title,
			description: post.excerpt,
			url: `/blog/${post.slug}`,
			publishedTime: post.dateISO,
			authors: ['Azhar Mahmood'],
			images: [image],
		},
		twitter: { card: 'summary_large_image', title: post.title, description: post.excerpt, images: [image.url] },
	};
}

export default function BlogPostPage({ params }: Props) {
	const index = blogPosts.findIndex((p) => p.slug === params.slug);
	const post = blogPosts[index];
	const Body = bodies[params.slug];
	if (!post || !Body) notFound();
	const next = [1, 2].map((n) => blogPosts[(index + n) % blogPosts.length]);

	return (
		<main className='flex min-h-screen flex-col bg-background selection:bg-primary/20' style={{ '--accent': post.theme.accent } as React.CSSProperties}>
			<Nav />
			<div className='container mx-auto max-w-7xl flex-grow px-4 pt-24 sm:px-6 md:pt-28'>
				<Link href='/blog' className='mb-4 ml-2 inline-flex h-11 items-center gap-2 text-sm font-semibold text-slate-300 transition-colors hover:text-white'>
					<ArrowLeft className='h-4 w-4' />
					All posts
				</Link>
				<PostHero post={post} />

				<div className='mt-12 px-2 lg:mt-20 xl:grid xl:grid-cols-[14rem_minmax(0,1fr)] xl:gap-20'>
					<div>
						<ReadingGuide />
					</div>
					<div className='min-w-0'>
						<article data-post className='post-body'>
							<Body />
						</article>

						<footer className='mt-20 max-w-[42rem] border-t border-white/15 pt-8'>
							{post.links.length > 0 && (
								<div className='flex flex-wrap gap-x-8 gap-y-1'>
									{post.links.map((link) => (
										<ProjectLink key={link.href} href={link.href} label={link.label} />
									))}
								</div>
							)}
							<p className='mt-5 leading-relaxed text-slate-300'>
								I’m Azhar. I’m open to founding engineer and AI engineering roles, so if you’re building something like this,{' '}
								<a href={`mailto:${CONTACT_INFO.email}`} className='font-semibold text-white underline decoration-[var(--accent)] decoration-2 underline-offset-4'>
									write to me
								</a>
								.
							</p>
						</footer>
					</div>
				</div>

				<section className='mt-24 px-2 pb-28 lg:mt-36'>
					<h2 className='font-display text-3xl font-extrabold tracking-tight md:text-5xl'>Read next</h2>
					<div className='mt-8 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:gap-x-16'>
						{next.map((p) => (
							<PostCard key={p.slug} post={p} />
						))}
					</div>
				</section>
			</div>
			<Footer />
		</main>
	);
}
