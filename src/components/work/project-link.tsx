import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

export default function ProjectLink({ href, label }: { href: string; label?: string }) {
	return (
		<Link
			href={href}
			target='_blank'
			rel='noopener noreferrer'
			className='group inline-flex min-h-11 items-center gap-1.5 font-semibold underline decoration-brand decoration-2 underline-offset-8 transition-colors hover:text-brand'
		>
			{label ?? new URL(href).hostname.replace(/^www\./, '')}
			<ArrowUpRight className='h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5' />
		</Link>
	);
}
