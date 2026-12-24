import type { BlogPostMeta } from '@/data/blog';
import { cn } from '@/lib/utils';
import CoverArt from './cover';

/** The coloured panel that opens a post and leads the blog page. */
export default function PostHero({ post, as: Heading = 'h1', children }: { post: BlogPostMeta; as?: 'h1' | 'h2'; children?: React.ReactNode }) {
	const { ground, ink } = post.theme;
	return (
		<div data-hero className='grid overflow-hidden rounded-3xl lg:min-h-[32rem] lg:grid-cols-[1.15fr_1fr]' style={{ background: ground, color: ink }}>
			<div className='order-2 flex flex-col p-6 pt-2 sm:p-10 sm:pt-4 lg:order-1 lg:p-14'>
				<p className='font-semibold'>{post.subject}</p>
				<Heading className='mt-4 font-display text-[clamp(2.25rem,5vw,4.25rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-balance'>{post.title}</Heading>
				<p className='mt-5 max-w-[34rem] text-lg leading-relaxed text-pretty lg:text-xl lg:leading-relaxed'>{post.excerpt}</p>
				<p className='mt-8 text-sm font-medium lg:mt-auto lg:pt-10'>
					<time dateTime={post.dateISO}>{post.date}</time>, {post.minutes} min read
				</p>
				{children}
			</div>
			<div className='order-1 flex items-center justify-center p-6 sm:p-8 lg:order-2 lg:pl-0'>
				<CoverArt slug={post.slug} className={cn('h-44 w-full sm:h-64 lg:h-auto')} />
			</div>
		</div>
	);
}
