import { Figure, H2, Table } from '@/components/blog/article';
import { OptimusDemo } from '@/components/work/mini-demos';

export default function OptimusCodeAd() {
	return (
		<>
			<p>
				Optimus Code is Ayan Mansuri’s app for practising coding and system design interviews. Ayan wrote the product. My part was a one-minute film to explain it, and I made it in September with AI video and a short Python script.
			</p>
			<Figure caption='The app’s main idea: a day only turns green when every goal is done.'>
				<OptimusDemo />
			</Figure>

			<H2>Use the thing first</H2>
			<p>
				Before writing a word, I ran the app on my own machine with a stand-in for the server, so no real user’s data was involved. I started a paper called “Design Chess Game” and took notes.
			</p>
			<p>
				That’s where the film came from. Each paper has ten questions: six multiple choice, three where you write code, and one where you fix a bug. You need 80% to pass. The questions are written for you, and the coding ones are checked by running a reference answer against the tests before you ever see them. Try again and you get a different paper.
			</p>
			<p>You can’t memorise your way through that. So I had my subject, and it wasn’t “AI-powered interview prep”.</p>

			<p>
				I also wrote down what the app really does, from its code, and kept that next to the script. The numbers in the film come straight from those notes.
			</p>

			<H2>The version I threw away</H2>
			<p>
				My first cut had a founder talking to the camera. I dropped it. A founder telling you their product is great is the least surprising thing in the world.
			</p>
			<p>
				So I started over from the other side of the desk: a student who keeps failing the same kind of interview. The film opens like this.
			</p>
			<blockquote>“I would memorize a design, then the question changed, and I had nothing to say.”</blockquote>
			<p>The whole script is about 148 words. That’s what fits in a minute if you let people breathe.</p>

			<H2>Two halves of a screen</H2>
			<p>
				The student is on the left and takes up 42% of the frame. The product is on the right with the other 58%. The student can be generated. <strong>The product can’t.</strong> Every screen on the right is a real capture from the app I ran, because a made-up interface in an ad is just a lie with good lighting.
			</p>
			<Table
				numeric={false}
				head={['Seconds', 'Student', 'Real screen']}
				rows={[
					['0 to 10', 'Keeps failing when the question changes', 'The problem list'],
					['10 to 20', 'Wants to know if they can really do it', 'The problem list'],
					['20 to 30', 'Starts a paper', 'Question 1 of 10'],
					['30 to 40', 'Gets a question they’ve never seen', 'A coding round'],
					['40 to 50', 'Picks a language, runs the sample tests', 'The bug-fixing round'],
					['50 to 60', 'The offer', 'A card with the code'],
				]}
			/>

			<H2>Directing a model that mumbles</H2>
			<p>
				The student is made of six ten-second clips from Gemini Omni, which generates the voice along with the picture. Keeping one person consistent across six clips meant describing them the same way every time: same face, same charcoal hoodie, same desk.
			</p>
			<p>
				The voice was harder. In one clip the student said a word twice. That’s easy to miss by ear, so I ran every clip through speech recognition and compared it with the script. I regenerated the fourth clip until the extra word was gone. The model also couldn’t say the discount code clearly, so I stopped asking it to and printed the code on screen.
			</p>
			<p>
				A short Python script then crops the student, places the screens and joins it all with ffmpeg. If a clip changes, I run it again and get a new film.
			</p>

			<H2>Being straight about it</H2>
			<p>
				The student doesn’t exist. The project says so clearly: it’s an AI dramatisation, not a recording of a real user. And the script never claims a result, like someone getting a job, because I have no such person to point to.
			</p>
			<p>
				The lesson I’d pass on is to spend your time on the first part. Generating clips is quick now. Knowing which ten seconds matter still means sitting down and using the product.
			</p>
		</>
	);
}
