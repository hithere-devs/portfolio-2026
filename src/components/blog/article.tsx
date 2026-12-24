import { cn } from '@/lib/utils';

/* Building blocks for posts. Plain tags are styled by .post-body in globals.css. */

const slugify = (text: string) =>
	text
		.toLowerCase()
		.replace(/[’']/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

export function H2({ children }: { children: string }) {
	return <h2 id={slugify(children)}>{children}</h2>;
}

export function Figure({ caption, children, className }: { caption?: React.ReactNode; children: React.ReactNode; className?: string }) {
	return (
		<figure className={cn('wide', className)}>
			{children}
			{caption && <figcaption>{caption}</figcaption>}
		</figure>
	);
}

export function Code({ children, caption }: { children: string; caption?: React.ReactNode }) {
	return (
		<Figure caption={caption}>
			<pre tabIndex={0}>
				<code>{children.trim()}</code>
			</pre>
		</Figure>
	);
}

export function Table({ head, rows, caption, numeric = true }: { head: string[]; rows: React.ReactNode[][]; caption?: React.ReactNode; numeric?: boolean }) {
	return (
		<Figure caption={caption}>
			<table>
				<thead>
					<tr>
						{head.map((h, i) => (
							<th key={h} scope='col' className={cn(numeric && i > 0 && 'num')}>
								{h}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row, r) => (
						<tr key={r}>
							{row.map((cell, i) =>
								i === 0 ? (
									<th key={i} scope='row'>
										{cell}
									</th>
								) : (
									<td key={i} className={cn(numeric && 'num')}>
										{cell}
									</td>
								),
							)}
						</tr>
					))}
				</tbody>
			</table>
		</Figure>
	);
}
