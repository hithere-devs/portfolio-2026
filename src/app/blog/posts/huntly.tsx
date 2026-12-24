import { Code, Figure, H2, Table } from '@/components/blog/article';
import { HuntlyDemo } from '@/components/work/mini-demos';

export default function Huntly() {
	return (
		<>
			<p>
				Huntly finds jobs that fit your resume and applies to them for you. Ayan Mansuri started it in August. I joined in September and took on the part that was failing: the applying.
			</p>
			<p>
				In four days of real use, Huntly had taken on 91 applications. Twenty went through. Seventy-one were sitting in a pile marked “review”. Counting every attempt, about 250 of them, only 8% ended in a confirmed submission.
			</p>

			<H2>Sort the failures first</H2>
			<p>
				I had two suspects. One was the servers, which run a real browser for every application. The other was the model. The old engine worked like a person with no plan: look at the page, pick an action, look again, repeat. A smarter model should do that better, right?
			</p>
			<p>Then I sorted the failed attempts by cause. Neither suspect was at the top.</p>
			<Table
				head={['What went wrong', 'How often']}
				rows={[
					['Submitted with a required field we knew was empty', '71 attempts'],
					['Clicked submit, didn’t recognise the result, gave up', '23 attempts'],
					['Required question that nobody had answered', '~120 questions'],
					['“Browser busy”, wrongly saved as a failure', '241 rows'],
				]}
				caption='From production data, 16 to 19 September.'
			/>
			<p>
				The last row looks the worst, but those were never real failures. A busy browser just means “wait”, and we’d been logging it as “failed”. The first row is the one that hurt. The system <em>knew</em> a field was empty and pressed the button anyway. No model fixes that. A check before the button does.
			</p>

			<H2>Read the form before opening a browser</H2>
			<p>
				Greenhouse and Ashby were 92% of our volume, and both publish their forms as data: every question, whether it’s required, and the exact options it accepts. So why were we discovering questions by staring at a page?
			</p>
			<p>I turned the engine around. It now plans the whole application first, without a browser:</p>
			<ol>
				<li>Get the form’s questions from the hiring platform.</li>
				<li>Fill in what we know for certain, such as name, links and resume.</li>
				<li>Make one model call for the rest, and reject any answer that isn’t one of the form’s exact options.</li>
				<li>If a required answer is still missing, ask the user and stop there.</li>
			</ol>
			<p>
				That last step changed how the product feels. You used to find out something failed. Now you get a question, you answer it, and the application carries on by itself.
			</p>
			<Figure caption='A small version of how it works. Answer the question to let it finish.'>
				<HuntlyDemo />
			</Figure>

			<H2>Trust nothing you typed</H2>
			<p>
				Web forms lie. You type a value, the page redraws, and it’s gone. So every field is written and then read back, and once more at the end. The submit button sits behind a single gate, and that gate only opens when every required field really holds a value, the resume is attached and the page shows no errors.
			</p>
			<p>
				After the click there’s a second problem: did it work? I save a marker <em>before</em> clicking, then look at the address, the network traffic and the text on the page.
			</p>
			<Code caption='Uncertain is a real answer. If we may already have applied, Huntly never tries again on its own. It waits for the receipt email.'>
				{`
confirmed      → applied
rejected       → fix the field, click again (twice at most)
wants a code   → read it from the email, continue
blocked        → stop
uncertain      → wait for the receipt email
`}
			</Code>

			<H2>A fresh browser for every form</H2>
			<p>
				I did have to fix the servers too. Every application used to run inside the user’s own saved Chrome profile, one at a time, with a cold start each time. But most company forms don’t need you to sign in. So now one Chrome stays running and each application gets its own clean, private window inside it. Nothing carries over from one to the next, and they can run side by side. The saved profile is only used for sites where you have an account.
			</p>
			<p>
				If something goes wrong <em>before</em> the click, like a dropped connection, it’s safe to try again, so Huntly does, after 1, 5 and 15 minutes. After the click, that safety is gone and so are the retries.
			</p>

			<H2>Testing without annoying anyone</H2>
			<p>
				You can’t test this by firing half-broken applications at real companies. I built local copies of the Greenhouse and Ashby forms and ran the full engine against those. Next came real forms with the last step switched off: fill everything, check everything, don’t click. That dry run is the default setting, and sending for real has to be turned on.
			</p>

			<H2>The bugs you only meet in production</H2>
			<ul>
				<li>
					<strong>Swapped codes.</strong> Two applications were waiting for an emailed code at the same moment, and each picked up the other’s. Gmail also groups these emails into one thread, so the newest code wasn’t always the one we read.
				</li>
				<li>
					<strong>The secret speed limit.</strong> A batch of 60 took two and a half hours. An old database column with a default of 1 was quietly overriding my setting, so everything ran one at a time.
				</li>
				<li>
					<strong>My own fix.</strong> I added a fair queue so one user couldn’t hog the system. The clean-up job saw applications waiting politely in line, decided they were stuck, and sent 63 of them to review before they’d started.
				</li>
			</ul>

			<H2>Lines it won’t cross</H2>
			<p>
				Something that speaks for you to an employer needs firm limits. If a form asks whether AI wrote the answer, that question goes to you. It used to fill in pronouns from the gender answer, which was wrong, so now it never guesses them. Sensitive questions are only answered from what you’ve told it. And when a site shows a CAPTCHA, Huntly stops and says so. It never tries to solve one.
			</p>

			<H2>Did it work?</H2>
			<p>
				In October I ran 70 fresh jobs through the new engine. The first pass got six. I fixed what broke, sent the rest round again, and ended with <strong>29 confirmed</strong>, meaning we saw the confirmation page. Another 27 hit a bot check. Of the last 14, four were the automation’s fault. Most of the rest needed something only the applicant could supply, or weren’t open to them in the first place.
			</p>
			<p>
				It’s a different set of jobs from September’s, so I won’t pretend it’s a clean experiment. But 20 out of 91 became 29 out of 70, and the failures I have left are ones I can name.
			</p>
			<p>
				On instinct, I’d have paid for bigger servers or a better model. The biggest real cause was a button we should never have clicked.
			</p>
		</>
	);
}
