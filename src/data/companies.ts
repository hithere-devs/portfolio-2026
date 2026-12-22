import caresy from '@/app/caresy.png';
import sad from '@/app/sad.png';
import { Company } from '@/types';

export const companies: Company[] = [
    {
        name: 'Samora AI',
        role: 'Founding Engineer, now Tech Lead',
        period: 'Dec 2024 — Present',
        logo: 'https://hithere-devs-public-86edc30b.s3.ap-south-2.amazonaws.com/SamoraLogo.png',
        slug: 'senior-software-engineer-samora-ai',
        tags: ['Voice AI', 'Evals', 'Post-training', 'Go', 'Python', 'AWS'],
        description: 'First engineering hire. I took the product from an empty repository to a YC W26 company, built the first real-time voice pipeline, then led the team that scaled it past 100,000 calls a day.',
        highlights: [
            'Own architecture, code review and release standards across 12+ production services, 3 ECS clusters and 40+ Lambdas.',
            'Designed the evaluation framework, then a drift-detection model trained on close to 500K labelled production calls. It now does the QA audit on its own.',
            'Led the rebuild onto one Temporal workflow for voice, WhatsApp, SMS, email and web chat.',
            'Leading the move into legal AI, with a first version live in pilot.',
        ],
    },
    {
        name: 'ReachInbox',
        role: 'Associate Backend Developer',
        period: 'May — Sep 2024',
        logo: 'https://hithere-devs-public-86edc30b.s3.ap-south-2.amazonaws.com/ri.png',
        slug: 'associate-backend-developer-reachinbox-ai',
        tags: ['Monitoring', 'Logging', 'API Response Times'],
        description: 'Rebuilt the analytics layer to take in more than a million emails per user per day, and cut API response times by 70 to 90% along the way.',
        highlights: [
            'Automated bulk mailbox and domain setup on Zapmail, including DNS, SPF and DKIM.',
            'Set up EFK logging and New Relic, so alerts arrived before customer bug reports did.',
        ],
    },
    {
        name: 'OpeninApp',
        role: 'Junior Backend Developer',
        period: 'Dec 2023 — May 2024',
        logo: 'https://hithere-devs-public-86edc30b.s3.ap-south-2.amazonaws.com/oia.png',
        slug: 'junior-backend-developer-openinapp',
        tags: ['Database Optim', 'Heavy Duty APIs', 'Payments System', 'AI Products'],
        description: 'Took B2B analytics APIs from 120 seconds down to 8 by restructuring the aggregations and working reports out ahead of time.',
        highlights: [
            'Built the click ingestion and attribution behind Smart Links and Business Links.',
            'Integrated payments, Amazon PAAPI and YouTube, and split monolithic jobs into services.',
        ],
    },
    {
        name: 'JarvIoT',
        role: 'Software Developer Intern (Frontend)',
        period: '2022 — 2023',
        logo: 'https://hithere-devs-public-86edc30b.s3.ap-south-2.amazonaws.com/jv.png',
        slug: 'software-developer-intern-(frontend)-jarviot',
        tags: ['React', 'UI', 'UX', 'Router', 'Next'],
        description: 'Leveraged React.js, Redux, and Bootstrap for responsive UI. Translated designs into cohesive interfaces. Strategically refactored code for 30% faster component and data rendering. Collaborated cross-functionally.',
    },
    {
        name: 'Caresy',
        role: 'Software Developer Intern (Backend)',
        period: '2022',
        logo: caresy,
        slug: 'software-developer-intern-(backend)-caresy',
        tags: ['AWS', 'Lambdas', 'Node Backend Systems'],
        description: 'Implemented the user model, authentication, and a wallet system with rewards. Fine-tuned APIs for a 20% reduction in response times. Managed AWS EC2, CI/CD with GitHub Actions, and AWS SNS for notifications.',
    },
    {
        name: 'Saddweb',
        role: 'Founder, Freelancing',
        period: '2020 — 2022',
        logo: sad,
        slug: 'freelancing-saddweb',
        tags: ['Client Management', 'Hiring', 'Marketing'],
        description: 'Founded this studio to help businesses take their products and services online and grow their performance and sales.',
    },
];

export const getCompanyBySlug = (slug: string): Company | undefined => {
    return companies.find(company => company.slug === slug);
};
