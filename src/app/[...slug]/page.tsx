import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Nav from '@/components/nav';
import Footer from '@/components/footer';
import { companies, getCompanyBySlug } from '@/data/companies';
import { COMPANY_PAGE_MAPPINGS } from '@/lib/constants';
import CaseStudyPage from './case-study-page';

interface Props {
	params: { slug: string[] };
}

const readSlug = ({ slug }: Props['params']) => decodeURIComponent(slug.join('/'));

export function generateStaticParams() {
	return companies.map((c) => ({ slug: [c.slug] }));
}

export function generateMetadata({ params }: Props): Metadata {
	const company = getCompanyBySlug(readSlug(params));
	if (!company) return {};
	return { title: `${company.name} | Azhar Mahmood`, description: company.description };
}

export default function Page({ params }: Props) {
	const key = COMPANY_PAGE_MAPPINGS[readSlug(params) as keyof typeof COMPANY_PAGE_MAPPINGS];
	if (!key) notFound();

	return (
		<main className='flex flex-col min-h-screen bg-background selection:bg-primary/20'>
			<Nav />
			<div className='flex-grow w-full'>
				<CaseStudyPage page={key} />
			</div>
			<Footer />
		</main>
	);
}
