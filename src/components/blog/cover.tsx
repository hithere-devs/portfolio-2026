import { cn } from '@/lib/utils';

/* One drawing per post, each taken from what the project actually does. */
/* All share an 800 × 500 canvas and use currentColor, so the cover's ink sets the colour. */

const wave = [60, 120, 90, 190, 260, 150, 320, 230, 380, 290, 340, 200, 300, 170, 240, 110, 150, 80, 50];

const art: Record<string, React.ReactNode> = {
	'how-we-walked-into-yc': wave.map((h, i) => (
		<rect key={i} x={62 + i * 36} y={250 - h / 2} width={22} height={h} rx={11} fill={i > 6 && i < 11 ? '#fff' : 'currentColor'} />
	)),
	clientsql: (
		<g fill='none' stroke='currentColor' strokeWidth={14} strokeLinecap='round'>
			<path d='M70 120H730' stroke='#fff' />
			<path d='M70 250H372' />
			<path d='M70 380H372' />
			<path d='M410 380H730' strokeDasharray='2 34' />
			<rect x={392} y={50} width={18} height={400} rx={9} fill='currentColor' stroke='none' />
			<circle cx={401} cy={120} r={34} fill='#fff' stroke='none' />
			<path d='m386 121 11 12 20-24' strokeWidth={9} strokeLinejoin='round' />
			<circle cx={401} cy={250} r={34} fill='currentColor' stroke='none' />
			<path d='m389 238 24 24m0-24-24 24' stroke='#fff' strokeWidth={9} />
			<circle cx={401} cy={380} r={34} fill='#ffd9cc' stroke='none' />
			<path d='M393 367v26m16-26v26' strokeWidth={8} />
			<circle cx={70} cy={120} r={16} fill='#fff' stroke='none' />
			<circle cx={70} cy={250} r={16} fill='currentColor' stroke='none' />
			<circle cx={70} cy={380} r={16} fill='currentColor' stroke='none' />
		</g>
	),
	huntly: (
		<g stroke='#000' strokeWidth={10} strokeLinecap='round' strokeLinejoin='round' fill='none'>
			{[70, 200].map((y) => (
				<g key={y}>
					<rect x={130} y={y} width={540} height={100} rx={30} fill='#fff' />
					<path d={`M180 ${y + 50}h170`} strokeWidth={16} />
					<path d={`m570 ${y + 52} 20 20 36-42`} stroke='#15803d' strokeWidth={15} />
				</g>
			))}
			<rect x={140} y={340} width={540} height={100} rx={30} fill='#000' />
			<rect x={130} y={330} width={540} height={100} rx={30} fill='#bcd3ff' />
			<path d='M180 380h230' strokeWidth={16} />
			<path d='M582 364c0-26 38-26 38 0 0 18-19 16-19 34' strokeWidth={12} />
			<circle cx={601} cy={412} r={8} fill='#000' stroke='none' />
		</g>
	),
	mutefeed: (
		<g>
			{[
				[60, 104, 1],
				[186, 16, 0],
				[224, 16, 0],
				[262, 104, 1],
				[388, 16, 0],
				[426, 16, 0],
			].map(([y, h, keep]) => (
				<g key={y}>
					<rect x={130} y={y} width={540} height={h} rx={keep ? 26 : 8} fill='currentColor' opacity={keep ? 1 : 0.28} />
					{keep === 1 && (
						<>
							<circle cx={186} cy={y + 52} r={26} fill='#d5dfba' />
							<path d={`M236 ${y + 38}h360M236 ${y + 68}h230`} stroke='#d5dfba' strokeWidth={13} strokeLinecap='round' opacity={0.75} />
						</>
					)}
				</g>
			))}
		</g>
	),
	'family-tree': (
		<g fill='none' stroke='currentColor' strokeWidth={9} strokeLinejoin='round'>
			<path d='M330 90h140M400 90v80h115v170H400v60' />
			<g fill='#bfe6d0'>
				<circle cx={310} cy={90} r={40} />
				<circle cx={490} cy={90} r={40} />
				<circle cx={170} cy={255} r={40} />
				<circle cx={400} cy={255} r={40} />
				<circle cx={630} cy={255} r={40} />
			</g>
			<circle cx={400} cy={420} r={42} fill='currentColor' />
		</g>
	),
	'quran-recitation-tracker': (
		<g fontSize={104} textAnchor='middle' style={{ fontFamily: '"Geeza Pro","Noto Naskh Arabic","Traditional Arabic",serif' }} direction='rtl'>
			<text x={400} y={128} fill='currentColor'>
				بِسْمِ ٱللَّهِ
			</text>
			<rect x={262} y={186} width={276} height={138} rx={28} fill='#fcd34d' />
			<text x={400} y={276} fill='currentColor'>
				ٱلرَّحْمَٰنِ
			</text>
			<text x={400} y={424} fill='currentColor' opacity={0.28}>
				ٱلرَّحِيمِ
			</text>
		</g>
	),
	'optimus-code-ad': (
		<g>
			<rect x={90} y={76} width={620} height={348} rx={30} fill='currentColor' />
			<clipPath id='ad-left'>
				<path d='M120 76h230v348H120a30 30 0 0 1-30-30V106a30 30 0 0 1 30-30Z' />
			</clipPath>
			<g clipPath='url(#ad-left)'>
				<rect x={90} y={76} width={260} height={348} fill='#e6dcff' />
				<circle cx={220} cy={222} r={54} fill='currentColor' />
				<path d='M110 440c0-90 48-136 110-136s110 46 110 136Z' fill='currentColor' />
			</g>
			<g stroke='#a78bfa' strokeWidth={14} strokeLinecap='round'>
				<path d='M400 146h150M430 192h200M430 238h130M400 284h90' />
				<path d='M400 354h120' stroke='#6ee7b7' />
			</g>
		</g>
	),
};

export default function CoverArt({ slug, className }: { slug: string; className?: string }) {
	return (
		<svg viewBox='0 0 800 500' className={cn('block', className)} aria-hidden focusable='false'>
			{art[slug]}
		</svg>
	);
}
