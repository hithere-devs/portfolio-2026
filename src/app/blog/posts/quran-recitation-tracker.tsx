import { Code, Figure, H2, Table } from '@/components/blog/article';
import { QuranDemo } from '@/components/work/mini-demos';

export default function QuranRecitationTracker() {
	return (
		<>
			<p>
				Start reciting from anywhere in the Quran, and the page should find the spot and follow along, word by word. I built a first version in February, with no model of my own and no server. Chrome does the listening, and the matching runs in the page.
			</p>
			<Figure caption='This one plays by itself. The real site listens to your microphone.'>
				<QuranDemo />
			</Figure>

			<H2>The text never changes</H2>
			<p>
				Most speech apps have to handle anything a person might say. Here, I know every possible sentence in advance. There are 6,236 ayat, and they’re fixed. So I don’t need a perfect transcript. I need one that’s good enough to tell which known line it’s closest to.
			</p>
			<p>
				That turns a hard speech problem into a search problem. Chrome’s built-in speech recognition, which is Google’s, gives me rough Arabic text as you talk, and my job is to line it up with the page.
			</p>

			<H2>Making two spellings agree</H2>
			<p>
				The Quran’s text is written with full vowel marks and some special letter forms. Speech recognition returns plain modern spelling. Compared letter by letter, they hardly match. So before anything else, both sides are simplified the same way: remove the marks and fold the different forms of a letter into one.
			</p>
			<Table
				numeric={false}
				head={['On the page', 'What I compare']}
				rows={[
					[
						<span key='a' lang='ar' dir='rtl' className='text-2xl'>
							بِسْمِ
						</span>,
						<span key='b' lang='ar' dir='rtl' className='text-2xl'>
							بسم
						</span>,
					],
					[
						<span key='a' lang='ar' dir='rtl' className='text-2xl'>
							ٱللَّهِ
						</span>,
						<span key='b' lang='ar' dir='rtl' className='text-2xl'>
							الله
						</span>,
					],
					[
						<span key='a' lang='ar' dir='rtl' className='text-2xl'>
							ٱلرَّحْمَٰنِ
						</span>,
						<span key='b' lang='ar' dir='rtl' className='text-2xl'>
							الرحمن
						</span>,
					],
				]}
			/>
			<p>
				It never gets to a perfect match. Some words are still spelled differently on each side, and speech recognition mishears. So I measure how many letters you’d have to change to get from one phrase to the other, and take the closest.
			</p>

			<H2>What gets compared</H2>
			<p>
				I keep the last five seconds of what you said and use at most the last 18 words. Then I slide a window along the known text and score each position. The window can be three words shorter or longer than what I heard, because recognition drops words and sometimes invents them.
			</p>
			<p>
				It can also stretch across up to three ayat in a row. People don’t pause neatly at the end of each one, so half of what I hear might belong to one ayah and half to the next. The position of the last matching word is where the highlight goes.
			</p>

			<H2>Searching without freezing the page</H2>
			<p>
				Comparing your last few words with every line in the Quran, several times a second, is too much for a browser tab. Two things keep it quick.
			</p>
			<p>
				The first is to look nearby. If you were on ayah 5 a moment ago, you’re almost certainly on 5 or 6 now, so it checks a few lines back and a few ahead. The second is for when it has no idea where you are: count how many of your words appear in each ayah, keep the best 140, and only compare those properly. It does that at most once every 1.2 seconds.
			</p>

			<H2>Knowing when to be stubborn</H2>
			<p>
				Many phrases in the Quran repeat, sometimes word for word in different surahs. A tracker that jumps to the best match every time will hop all over the place. One that never jumps gets stuck the moment you move on.
			</p>
			<p>So it has three moods, and each needs a different amount of proof:</p>
			<Table
				numeric={false}
				head={['Mood', 'Proof it needs']}
				rows={[
					['Finding you', '80% match, twice in a row on the same ayah'],
					['Following you', '60% match, once'],
					['Lost you', '78% match, twice in a row on the same ayah'],
				]}
			/>
			<p>
				It’s picky about where you start and relaxed once it’s sure. Three weak matches in a row, or three and a half seconds without a good one, and it admits it’s lost and looks again. The match score is averaged over the last five readings, so one bad moment doesn’t throw it off.
			</p>
			<Code caption='While it’s following you, two small rules do most of the work of making the highlight feel calm.'>
				{`
the highlight never moves backwards
stuck near the end of an ayah? step to the next one
`}
			</Code>
			<p>
				Speech recognition keeps revising its last few words, so without the first rule the highlight twitches back and forth. The cost is that if you go back to repeat an ayah, it won’t go back with you.
			</p>

			<H2>What it can’t do yet</H2>
			<p>
				It’s a prototype. It works in Chrome only, because it leans on Chrome’s speech recognition, and that was made for ordinary talking, not for recitation with long, stretched vowels. I also haven’t measured its accuracy properly, so I won’t quote a number.
			</p>
			<p>
				To use it in a mosque I’d replace the listening part with a speech model trained on recitation. The matching wouldn’t have to change much, which was the point of keeping the two apart.
			</p>
		</>
	);
}
