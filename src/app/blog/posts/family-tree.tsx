import RowPlacement from '@/components/blog/row-placement';
import { Figure, H2, Table } from '@/components/blog/article';
import { FamilyTreeDemo } from '@/components/work/mini-demos';

export default function FamilyTree() {
	return (
		<>
			<p>
				In March I started building a family tree app for my relatives. Adding people is mostly forms. There are 1,482 of us in it now, and the hard part has been drawing that many people so you can still read it.
			</p>
			<p>
				The app is private, because it’s full of real people’s details. So there’s no link here, and everyone in the demo below is just “You” and “Cousin”. The ideas are the same.
			</p>

			<H2>What’s the word for that?</H2>
			<p>
				English is lazy about family. “Uncle” covers your father’s brother, your mother’s brother and the man who married your aunt. Urdu has a word for each. Chacha is your father’s younger brother. Khala is your mother’s sister. Bhanja is your sister’s son.
			</p>
			<p>
				So when the app answers “how are we related?”, it finds the path between two people and reads it as a sequence of steps: up to a parent, across to a sister, down to a son. A set of plain functions turns that path into the right word in both languages. There’s no AI in it, so it’s instant and works offline.
			</p>
			<Figure caption='Tap anyone to see the path and the word for it.'>
				<FamilyTreeDemo />
			</Figure>
			<p>
				Names were another surprise. Many relatives share the same one, so a search result that only shows a name is useless. Now every list shows the father’s name too, and you can search by it.
			</p>

			<H2>Where the drawing happens</H2>
			<p>
				At first the browser worked out every position itself. That works for a small tree. For one this size, it makes your phone redo the maths for the whole family.
			</p>
			<p>
				So I moved the layout to the server. It works out where everybody goes once, after each change, and stores it. Your phone gets finished positions and only draws the part you’re looking at. You can pinch, drag and search, and it comes back to where you left off.
			</p>

			<H2>The tree that moved on its own</H2>
			<p>
				The strangest bug: you’d add one person, and half the family would move. I tested it by feeding in the same data in a different order. Up to 1,472 of 1,475 people changed position. Same family, completely different picture.
			</p>
			<p>
				The cause was quiet. I never told the database which order to return people in, so it used whatever order they were stored in. Saving the new positions changed that order, and the next drawing started from a different place. The fix was to read everyone in a fixed order, and to start each drawing from where people already are. Now adding someone nudges the tree instead of rebuilding it.
			</p>

			<H2>Stop pushing people to the right</H2>
			<p>
				Each generation is a row, and nobody may overlap. My first version walked along the row from left to right, and whenever two people collided it pushed the second one over. Easy, and wrong. Every push added up, so by the end of a long row, children were sitting miles from their own parents.
			</p>
			<p>
				What I wanted was a fair deal: when a group is too crowded, everyone gives way a little, in both directions. That’s an old statistics problem with a neat solution called <em>pool adjacent violators</em>. If two neighbours collide, you join them into one block and centre the block on where its members wanted to be. If that block hits another, join those too. One pass, and you have the best possible answer for the row.
			</p>
			<Figure caption='Each dot is where a child would like to sit, right under their parents. Switch between the two methods.'>
				<RowPlacement />
			</Figure>
			<p>I run it down the tree and then back up, so parents settle over their children as well.</p>

			<p>
				Two rules pull against each other here. A married couple has to share a row, and a child has to sit below both parents. Put a couple on one row, and you might have just moved someone level with their own mother. That had happened to 45 people. So the layout goes back and forth between the two rules until both hold for everyone.
			</p>

			<H2>Lines that go around people</H2>
			<p>
				A line from a parent to a child two rows down used to run straight through whoever stood in between. It looked like those people were related when they weren’t, which is the one mistake a family tree can’t make.
			</p>
			<p>
				Now a line that has to pass a row looks for the nearest clear gap and steps through it, and when two lines share a gap they get their own lanes. If someone is standing between a husband and wife, the line between them goes over the top.
			</p>
			<Table
				head={['On the real tree', 'Before', 'After']}
				rows={[
					['People with a line running through them', '49', '0'],
					['People overlapping', '3', '0'],
					['Children far away from their parents (over 30 widths)', '355', '101'],
					['Average distance from parents, in widths', '29', '11.5'],
				]}
			/>
			<p>It isn’t perfect. 101 children are still far from their parents. When branches of a family marry into each other, a flat drawing has to stretch somebody.</p>

			<H2>Don’t let people break it</H2>
			<p>
				More than one person edits this. So a save either works completely or changes nothing. Duplicates get merged instead of deleted, which keeps the links to parents and children. And it refuses any merge that would make someone their own ancestor.
			</p>

			<H2>An AI that isn’t allowed to know anything</H2>
			<p>
				In October I added a chat where you can ask things like “how many cousins do I have?”. A language model will happily invent a cousin, so mine isn’t allowed to answer from memory. It can only call functions that look at the live tree, and it answers from what they return. For counting relatives, I checked those functions against a second, separate calculation for every person in the tree.
			</p>
			<p>
				While it works, the chat shows what it’s looking up. Any name in the answer can be tapped to open that person, so you can check it yourself.
			</p>
		</>
	);
}
