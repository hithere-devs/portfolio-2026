import { Code, Figure, H2, Table } from '@/components/blog/article';
import ClientSqlDemo from '@/components/work/clientsql-demo';

export default function ClientSql() {
	return (
		<>
			<p>
				ClientSQL started in August as a chat box for databases. You ask a question, it writes the SQL, you get a table. That turned out to be the easy half.
			</p>
			<p>
				Coding agents can already write SQL. What worried me was the step after that. The agent usually connects with whatever password is in the <code>.env</code> file, which is often the same one the backend uses. It can read everything. It can change everything. And if a row goes missing, the database log shows one shared user, so you can’t tell who did it.
			</p>
			<p>
				So I dropped the chat box and wrote down what I was really building: something that decides who, or which tool, may act on a database, and can prove afterwards what happened. 
			</p>

			<H2>One rule to build on</H2>
			<p>
				<strong>An agent gets the same access as the person who set it up, or less. Never more.</strong> Nothing is allowed until someone grants it. Each tool gets its own token, so I can cut off Cursor without touching my own login or rotating a password. No tool ever sees the database password at all.
			</p>
			<p>It sounds obvious. But it settles a surprising number of later arguments, because any feature that would break the rule is simply off the table.</p>
			<Figure caption='Pick a client and a request. Then revoke the client and try again.'>
				<ClientSqlDemo />
			</Figure>

			<H2>One job per service</H2>
			<p>
				The rule only holds if no single piece of code can break it. So the work is split up, and the parts that face the outside world aren’t the parts that touch your database.
			</p>
			<Table
				numeric={false}
				head={['Part', 'Its one job']}
				rows={[
					['Two front doors', 'One for people in a browser, one for coding tools over MCP. Neither can run SQL itself'],
					['Access', 'Decides who may do what, and holds policies, reviews and requests'],
					['Query runner', 'Reads and changes rows, after checking permissions again for itself'],
					['Migration runner', 'The only part that can change a schema'],
					['Credentials', 'Keeps database passwords encrypted, away from people and tools'],
					['Audit', 'Writes down who, through which tool, did what, and how it ended'],
				]}
			/>
			<p>
				Notice that permissions get checked twice, once when you ask and once by the service that does the work. That’s deliberate. A bug in the first check shouldn’t be enough to reach your data.
			</p>
			<p>
				Some databases can’t be reached from the internet, and shouldn’t be. For those you run a small agent inside your own network. It connects out to ClientSQL, so you don’t have to open a port.
			</p>

			<H2>Showing a change before making it</H2>
			<p>
				Writes are where it gets serious. The first version had a <code>confirm=true</code> flag, and I ended up closing that path completely, because an agent that can send a query can also send <code>true</code>.
			</p>
			<p>Now a write is a request, and it goes through these steps:</p>
			<ol>
				<li>PostgreSQL’s own parser reads the statement. Checking the first word of a query, or splitting on semicolons, is easy to fool. A syntax tree isn’t.</li>
				<li>ClientSQL works out which rows would change, without running the change.</li>
				<li>It saves the SQL, those rows, the policy and the person’s identity as one record that can’t be edited.</li>
				<li>Someone else approves it. You can’t approve your own request, and an agent can’t approve anything.</li>
				<li>Just before running, it checks everything again. If the rows or the permissions have moved since the preview, it stops.</li>
			</ol>
			<p>
				A team can choose to skip the review step for small changes outside production. In production, a second person always has to look. With no policy set, a request can touch at most 1,000 rows, and an <code>UPDATE</code> or <code>DELETE</code> on a whole table is blocked.
			</p>

			<H2>The part I didn’t build</H2>
			<p>
				I didn’t write a migration engine. Plenty of teams already use Liquibase, and it already knows whether a change has been applied. So Liquibase stays the only thing that ever changes a schema, and ClientSQL handles what surrounds it: who asked, who approved, exactly which plan they saw, and what happened.
			</p>
			<p>
				“Which plan they saw” is literal. Approving sends back a hash of the plan on your screen. If the plan changed while you were reading, the approval is refused and you have to look again.
			</p>

			<p>
				Teams work in two ways, so it supports both. Either someone approves the plan on the pull request before it’s merged, or merging is the approval and the change runs afterwards. Undo is deliberately narrow: you can only roll back the newest run, and only after it checks that the database’s own history still ends exactly where ClientSQL thinks it does.
			</p>

			<H2>What if it dies halfway?</H2>
			<p>No user will ever see this part. It’s the one I’d show another engineer first.</p>
			<p>
				Liquibase commits your SQL first and writes its history row second. Those are two separate commits. If the process dies at the wrong moment, a timeout tells you nothing. The table might exist or it might not. The usual reflex is to retry, and retrying a schema change that already ran is how you turn a hiccup into an outage.
			</p>
			<Code caption='The gap I cared about. A timeout looks the same whether you crashed before, between or after these lines.'>
				{`
admission recorded      this worker may run this change
SQL committed           the table now exists
history row committed   Liquibase knows it exists
                        ← crash here
result sent back        ClientSQL knows it exists
`}
			</Code>
			<p>
				So the worker records evidence as it goes, and I tested it by being cruel. A script holds back the response right after the commit, kills the worker with <code>SIGKILL</code>, lets its lease run out and starts a new one. The second worker found the evidence, restored the exact receipt and didn’t run the SQL again. One table, one history row.
			</p>
			<p>
				When the evidence isn’t complete, ClientSQL doesn’t guess. It marks the run as unverified, blocks further changes to that database and asks a person to look. I’d rather show “I don’t know” than a green tick I can’t back up.
			</p>

			<p>
				These tests break databases on purpose, so they only ever run against throwaway ones created for the test. If the sandbox isn’t there, the script stops. It never falls back to a saved connection.
			</p>

			<H2>Small choices that follow from the rule</H2>
			<Table
				numeric={false}
				head={['I needed', 'The easy way', 'What I did']}
				rows={[
					['Product analytics', 'Let the browser talk to another domain', 'Forward events through my own server, without cookies, and strip table and row names first'],
					['Edit cells in a table', 'Save each cell as you type', 'Turn the edits into one UPDATE that only applies if the old values are still there'],
					['Account recovery', 'Let an admin switch off two-factor login', 'Recovery codes only. There is no admin bypass'],
				]}
			/>

			<H2>Where it is now</H2>
			<p>
				ClientSQL is 13 Go services with a React front end, on Google Cloud. It’s live, and it works with Claude Code, Cursor and Codex over MCP. I’m also my own customer: in September I set up Claude Code on my family tree’s database through it, limited to five tables, with every write going through a request.
			</p>
			<p>
				If you take one thing from this, make it the crash test. Everything looks finished until you kill it at the worst possible moment. That script is why I trust the green tick.
			</p>
		</>
	);
}
