import type { Metadata } from 'next';
import { Bricolage_Grotesque, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import CustomCursor from '@/components/ui/custom-cursor';

const bricolage = Bricolage_Grotesque({
	subsets: ['latin'],
	variable: '--font-sans',
	display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
	subsets: ['latin'],
	variable: '--font-mono',
	display: 'swap',
});

export const metadata: Metadata = {
	metadataBase: new URL('https://hitheredevs.com'),
	title: 'Azhar Mahmood | AI Engineer & Tech Lead',
	description:
		'First engineer at Samora AI (YC W26). I built the voice pipeline that now handles 100,000+ calls a day, and the evals and post-training behind it.',
	openGraph: {
		type: 'website',
		locale: 'en_US',
		url: 'https://hitheredevs.com/',
		title: 'Azhar Mahmood | AI Engineer & Tech Lead',
		description:
			'First engineer at Samora AI (YC W26). I built the voice pipeline that now handles 100,000+ calls a day, and the evals and post-training behind it.',
	},
	twitter: {
		card: 'summary_large_image',
		title: 'Azhar Mahmood | AI Engineer & Tech Lead',
		description:
			'First engineer at Samora AI (YC W26). I built the voice pipeline that now handles 100,000+ calls a day, and the evals and post-training behind it.',
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en' className='dark'>
			<body
				className={cn(
					'min-h-screen font-sans antialiased',
					bricolage.variable,
					jetbrainsMono.variable
				)}
			>
				<CustomCursor />
				{children}
			</body>
		</html>
	);
}
