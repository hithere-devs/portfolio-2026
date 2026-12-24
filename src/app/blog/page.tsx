import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Footer from '@/components/footer';
import Nav from '@/components/nav';
import PostCard from '@/components/blog/post-card';
import PostHero from '@/components/blog/post-hero';
import { blogPosts } from '@/data/blog';

const description = 'How I built each project: what I was trying to do, what broke, and what I changed.';

export const metadata: Metadata = {
	title: 'Notes from the build | Azhar Mahmood',
	description,
	alternates: { canonical: '/blog' },
};

export default function BlogIndexPage() {
	const [lead, ...rest] = blogPosts;
	return (
		<main className='flex min-h-screen flex-col bg-background selection:bg-primary/20'>
			<Nav />
			<div className='container mx-auto max-w-7xl flex-grow px-4 pb-28 pt-32 sm:px-6 md:pt-40'>
				<header className='px-2 lg:flex lg:items-end lg:justify-between lg:gap-16'>
					<h1 className='font-display text-5xl font-extrabold leading-[0.92] tracking-tighter md:text-7xl lg:text-8xl'>
						Notes from <br className='hidden sm:block' />
						the <span className='text-brand'>build</span>
					</h1>
					<p className='mt-5 max-w-md text-lg leading-relaxed text-muted-foreground text-pretty lg:mt-0'>{description}</p>
				</header>

				<Link href={`/blog/${lead.slug}`} className='group mt-12 block rounded-3xl outline-offset-8 lg:mt-20'>
					<PostHero post={lead} as='h2'>
						<span className='mt-5 inline-flex items-center gap-2 font-bold underline decoration-2 underline-offset-8'>
							Read it
							<ArrowRight className='h-5 w-5 transition-transform duration-300 group-hover:translate-x-1' />
						</span>
					</PostHero>
				</Link>

				<div className='mt-16 grid gap-x-10 gap-y-16 md:grid-cols-2 lg:mt-24 lg:gap-x-16 lg:gap-y-24'>
					{rest.map((post) => (
						<PostCard key={post.slug} post={post} />
					))}
				</div>
			</div>
			<Footer />
		</main>
	);
}
