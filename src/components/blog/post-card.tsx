import Link from 'next/link';
import type { BlogPostMeta } from '@/data/blog';
import { cn } from '@/lib/utils';
import CoverArt from './cover';

export default function PostCard({ post, compact = false }: { post: BlogPostMeta; compact?: boolean }) {
	return (
		<Link href={`/blog/${post.slug}`} className='group block rounded-3xl outline-offset-8'>
			<div
				className={cn('flex items-center justify-center overflow-hidden rounded-3xl p-6 sm:p-8', compact ? 'aspect-[2/1]' : 'aspect-[16/10]')}
				style={{ background: post.theme.ground, color: post.theme.ink }}
			>
				<CoverArt slug={post.slug} className='h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]' />
			</div>
			<h3 className={cn('mt-6 font-display font-extrabold leading-[1.08] tracking-tight text-balance transition-colors group-hover:text-brand', compact ? 'text-xl md:text-2xl' : 'text-2xl md:text-4xl')}>
				{post.title}
			</h3>
			{!compact && <p className='mt-3 leading-relaxed text-slate-300 text-pretty lg:text-lg'>{post.excerpt}</p>}
			<p className='mt-3 text-sm text-muted-foreground'>
				{post.subject}. {post.minutes} min read
			</p>
		</Link>
	);
}
