import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PostCard from '@/components/blog/post-card';
import { blogPosts } from '@/data/blog';

export default function WritingTeaser() {
	return (
		<section className='container mx-auto max-w-7xl px-6 rail:pl-16 py-20 lg:py-32'>
			<div className='lg:flex lg:items-end lg:justify-between lg:gap-16'>
				<h2 className='font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-tighter md:text-7xl lg:text-8xl'>
					From the <span className='text-brand'>build</span>
				</h2>
				<div className='mt-5 max-w-md lg:mt-0'>
					<p className='text-lg leading-relaxed text-muted-foreground text-pretty'>How each project came together, including the parts that broke.</p>
					<Link href='/blog' className='group mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold underline decoration-brand decoration-2 underline-offset-8 transition-colors hover:text-brand'>
						All {blogPosts.length} posts
						<ArrowRight className='h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5' />
					</Link>
				</div>
			</div>
			<div className='mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3 lg:mt-16 lg:gap-x-12'>
				{blogPosts.slice(0, 3).map((post) => (
					<PostCard key={post.slug} post={post} compact />
				))}
			</div>
		</section>
	);
}
