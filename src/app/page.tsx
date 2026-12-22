import Nav from '@/components/nav';
import Footer from '@/components/footer';
import HeroSection from '@/components/hero-section';
import MobileHero from '@/components/mobile-hero';
import CallStory from '@/components/call-story/call-story';
import WorkSection from '@/components/work/work-section';
import ExperienceSection from '@/components/experience-section';
import SkillsSection from '@/components/skills-section';
import WritingTeaser from '@/components/writing-teaser';
import ContactCTA from '@/components/contact-cta';
import GlobalTimeline from '@/components/global-timeline';

export default function Home() {
	return (
		<main className='relative flex min-h-screen flex-col bg-background selection:bg-primary/20'>
			{/* Global Scroll Progress Line */}
			<GlobalTimeline />

			<Nav />

			<div id='top' className='relative z-10'>
				<div className='md:hidden'>
					<MobileHero />
				</div>
				<div className='hidden md:block'>
					<HeroSection />
				</div>
			</div>

			<CallStory />

			<div id='projects'>
				<WorkSection />
			</div>

			<div id='experience'>
				<ExperienceSection />
			</div>

			<div id='skills'>
				<SkillsSection />
			</div>

			<div id='writing'>
				<WritingTeaser />
			</div>

			<ContactCTA />
			<Footer />
		</main>
	);
}
