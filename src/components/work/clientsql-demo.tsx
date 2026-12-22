'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type Verdict = 'allowed' | 'review' | 'blocked';

const clients = ['Claude Code', 'Cursor', 'Codex'] as const;

const requests: {
	label: string;
	sql: string;
	verdict: Verdict;
	policy: string;
	outcome: string;
}[] = [
	{
		label: 'Read orders',
		sql: 'SELECT id, total, status\nFROM sales.orders LIMIT 20;',
		verdict: 'allowed',
		policy: 'sales.orders, read',
		outcome: '20 rows returned',
	},
	{
		label: 'Peek at payroll',
		sql: 'SELECT name, salary\nFROM hr.payroll;',
		verdict: 'blocked',
		policy: 'hr.payroll is not in scope',
		outcome: 'Never reached the database',
	},
	{
		label: 'Add a column',
		sql: 'ALTER TABLE sales.orders\nADD COLUMN note text;',
		verdict: 'review',
		policy: 'Production schema change',
		outcome: 'Rollback SQL ready, waiting for a second person',
	},
];

const verdicts: Record<Verdict, { label: string; dot: string; text: string; stop: string }> = {
	allowed: { label: 'Allowed', dot: 'bg-brand', text: 'text-brand', stop: '100%' },
	review: { label: 'Needs review', dot: 'bg-white', text: 'text-foreground', stop: '50%' },
	blocked: { label: 'Blocked', dot: 'bg-amber-400', text: 'text-amber-400', stop: '50%' },
};

export default function ClientSqlDemo() {
	const [client, setClient] = useState<(typeof clients)[number]>('Claude Code');
	const [index, setIndex] = useState(0);
	const [revoked, setRevoked] = useState(false);
	const request = requests[index];
	const verdict = verdicts[revoked ? 'blocked' : request.verdict];
	const run = `${client}-${index}-${revoked}`;

	const record = [
		['Human', 'Azhar'],
		['Client', client],
		['Policy', revoked ? 'Client access revoked' : request.policy],
		['Outcome', revoked ? 'Blocked. Azhar’s own access is unchanged' : request.outcome],
	];

	return (
		<div className='rounded-3xl bg-[hsl(224_55%_9%)] p-5 sm:p-8'>
			<div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-3'>
				<div role='group' aria-label='AI client' className='flex flex-wrap gap-1'>
					{clients.map((c) => (
						<button
							key={c}
							type='button'
							aria-pressed={client === c}
							onClick={() => setClient(c)}
							className={cn(
								'min-h-11 rounded-full px-4 text-sm font-semibold transition-colors duration-200',
								client === c ? 'bg-white/10 text-foreground' : 'text-muted-foreground hover:text-foreground'
							)}
						>
							{c}
						</button>
					))}
				</div>
				<button
					type='button'
					role='switch'
					aria-checked={!revoked}
					onClick={() => setRevoked((r) => !r)}
					className='flex min-h-11 items-center gap-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
				>
					Access
					<span className={cn('relative h-6 w-10 rounded-full transition-colors duration-300', revoked ? 'bg-white/15' : 'bg-brand')}>
						<span className={cn('absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform duration-300', !revoked && 'translate-x-4')} />
					</span>
				</button>
			</div>

			{/* The request travels from client to policy to database */}
			<div className='mt-8 px-1' aria-hidden>
				<div className='relative h-px bg-white/15'>
					<motion.span
						key={`line-${run}`}
						className={cn('absolute left-0 top-0 h-px', verdict.dot)}
						initial={{ width: '0%' }}
						animate={{ width: verdict.stop }}
						transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
					/>
					{['0%', '50%', '100%'].map((left) => (
						<span key={left} className='absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-[2px] bg-white/40' style={{ left }} />
					))}
					<motion.span
						key={`token-${run}`}
						className={cn('absolute top-1/2 -ml-2 -mt-2 h-4 w-4 rounded-[4px]', verdict.dot)}
						initial={{ left: '0%', rotate: 0 }}
						animate={{ left: verdict.stop, rotate: verdict.stop === '100%' ? 360 : 180 }}
						transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
					/>
				</div>
				<div className='mt-4 flex justify-between text-sm text-muted-foreground'>
					<span>Client</span>
					<span>Policy</span>
					<span>Database</span>
				</div>
			</div>

			<div role='group' aria-label='Request' className='mt-8 flex flex-wrap gap-2'>
				{requests.map((r, i) => (
					<button
						key={r.label}
						type='button'
						aria-pressed={index === i}
						onClick={() => setIndex(i)}
						className={cn(
							'min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors duration-200',
							index === i ? 'border-foreground bg-foreground text-background' : 'border-white/15 text-muted-foreground hover:border-white/40 hover:text-foreground'
						)}
					>
						{r.label}
					</button>
				))}
			</div>

			<pre className='mt-5 min-h-[3.5rem] whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-300'>{request.sql}</pre>

			<div aria-live='polite' className='mt-5 border-t border-white/10 pt-5'>
				<AnimatePresence mode='wait' initial={false}>
					<motion.div key={run} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
						<p className={cn('font-display text-3xl font-extrabold tracking-tight', verdict.text)}>{verdict.label}</p>
						<dl className='mt-4 grid min-h-[9.5rem] content-start gap-x-6 gap-y-2 text-sm sm:min-h-[6.5rem] sm:grid-cols-[5rem_1fr]'>
							{record.map(([k, v]) => (
								<div key={k} className='flex gap-4 sm:contents'>
									<dt className='w-16 shrink-0 text-muted-foreground sm:w-auto'>{k}</dt>
									<dd className='text-foreground'>{v}</dd>
								</div>
							))}
						</dl>
					</motion.div>
				</AnimatePresence>
			</div>
			<p className='mt-4 text-xs text-muted-foreground'>Example data. No query runs.</p>
		</div>
	);
}
