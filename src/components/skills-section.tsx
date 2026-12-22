import { stack } from '@/data/stack';

export default function SkillsSection() {
	return (
		<section className='container mx-auto max-w-7xl px-6 rail:pl-16 py-20 lg:py-32'>
			<h2 className='font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-tighter md:text-7xl lg:text-8xl'>
				What I <span className='text-brand'>use</span>
			</h2>
			<dl className='mt-12 lg:mt-20'>
				{stack.map((group) => (
					<div key={group.name} className='group/row grid gap-3 border-t border-white/10 py-7 lg:grid-cols-12 lg:gap-16 lg:py-9'>
						<dt className='text-muted-foreground lg:col-span-3 lg:pt-2'>{group.name}</dt>
						<dd className='lg:col-span-9'>
							<ul className='flex flex-wrap gap-x-5 gap-y-1 lg:gap-x-8 lg:gap-y-2'>
								{group.items.map((item) => (
									<li
										key={item}
										className='font-display text-2xl font-bold tracking-tight transition-colors duration-200 hover:!text-brand group-hover/row:text-muted-foreground lg:text-4xl'
									>
										{item}
									</li>
								))}
							</ul>
						</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
