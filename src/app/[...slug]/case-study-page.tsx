'use client';

import type { COMPANY_PAGE_MAPPINGS } from '@/lib/constants';
import Reachinbox from './pages/reachinbox';
import SamoraAI from './pages/samora-ai';
import Openinapp from './pages/openinapp';
import Jarviot from './pages/jarviot';
import Caresy from './pages/caresy';
import Saddweb from './pages/saddweb';

export type CaseStudyKey = (typeof COMPANY_PAGE_MAPPINGS)[keyof typeof COMPANY_PAGE_MAPPINGS];

const pages: Record<CaseStudyKey, React.ComponentType> = {
	'samora-ai': SamoraAI,
	reachinbox: Reachinbox,
	openinapp: Openinapp,
	jarviot: Jarviot,
	caresy: Caresy,
	saddweb: Saddweb,
};

/** Client side because the case studies hand icon components to interactive diagrams. */
export default function CaseStudyPage({ page }: { page: CaseStudyKey }) {
	const CaseStudy = pages[page];
	return <CaseStudy />;
}
