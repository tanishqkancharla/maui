import { Code } from "../components/Code"
import { Panel } from "./Panel"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { Text } from "../components/Text"
import {
	Blockquote,
	H1,
	H2,
	H3,
	Li,
	Link,
	Ol,
	P,
	Ul,
} from "../components/Typography"

export function ProsePage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Prose</H2>
			<P>
				Typography components carry no margin of their own. <Code>Prose</Code>{" "}
				is the wrapper that supplies vertical rhythm between headings,
				paragraphs, and other block content — spacing is a property of the
				container, not the elements passing through it.
			</P>

			<H3>Example</H3>
			<Panel>
				<Prose>
					<H1>Why fast tools change how people think</H1>
					<P>
						Most software teams treat latency as a polish item — something to
						trim after the feature list settles. In practice, response time
						quietly shapes what users are willing to try in the first place.
					</P>
					<P>
						When every filter, search, or navigation step takes half a second,
						people stop exploring. They form one careful hypothesis, wait for
						the result, and move on. Drop that same interaction below fifty
						milliseconds and the tool stops feeling like a remote request; it
						behaves like paper on a desk.
					</P>
					<H2>Designing for direct manipulation</H2>
					<P>
						Fast interfaces rely less on clever caching than on keeping working
						state close to the screen. Instead of round-tripping through a
						server for every sort or selection, the client holds a local slice
						of the data and reconciles edits in the background, as explored in
						the{" "}
						<Link href="https://www.inkandswitch.com/local-first/">
							Ink &amp; Switch local-first essay
						</Link>
						.
					</P>
					<Blockquote>
						Speed is not merely a convenience; once a tool responds faster than
						you can lose your train of thought, it becomes a different kind of
						instrument.
					</Blockquote>
					<H3>Three habits that keep interactions crisp</H3>
					<Ul>
						<Li>
							Render optimistic state immediately instead of blocking on network
							confirmation.
						</Li>
						<Li>
							Keep layout and typography stable while streaming content so the
							reader never loses their place.
							<Ul>
								<Li>Reserve fixed heights for toolbars and media slots.</Li>
								<Li>Avoid shifting font metrics between reading and editing.</Li>
							</Ul>
						</Li>
						<Li>
							Measure real frame times in the browser rather than relying on
							synthetic benchmarks.
						</Li>
					</Ul>
					<H2>Putting it into practice</H2>
					<P>
						Start with the single loop users repeat fifty times a day — opening
						a thread, switching tabs, or scanning search results — and budget
						every millisecond from keypress to paint:
					</P>
					<Ol>
						<Li>Instrument input-to-paint latency on realistic data volumes.</Li>
						<Li>Move read-heavy state into an in-memory store on the client.</Li>
						<Li>Defer non-critical formatting and secondary panes until idle.</Li>
					</Ol>
				</Prose>
			</Panel>

			<H3>Sizes</H3>
			<P>
				<Code>Prose</Code> draws from the same <Code>text</Code> scale as
				standalone typography. Its <Code>size</Code> prop sets the base step (
				<Code>sm</Code>, <Code>md</Code>, or <Code>lg</Code>) and scales
				vertical rhythm (<Code>8px</Code>, <Code>10px</Code>, or{" "}
				<Code>16px</Code> between blocks and below headings). Default{" "}
				<Code>md</Code> matches standalone typography.
			</P>
			<Panel>
				<Text size="xs" color="lowContrast" monospace>
					size=&quot;sm&quot;
				</Text>
				<Prose size="sm">
					<H2>Compact reading</H2>
					<P>
						Small prose shifts down one step to <Code>sm</Code> (13/20px) with
						8px block spacing — useful for dense cards or sidebars.
					</P>
				</Prose>
			</Panel>
			<Panel>
				<Text size="xs" color="lowContrast" monospace>
					size=&quot;md&quot; (default)
				</Text>
				<Prose size="md">
					<H2>Standard reading</H2>
					<P>
						Medium uses the same <Code>md</Code> (14/22px) base as standalone
						typography, adding 80ch measure and 10px block rhythm.
					</P>
				</Prose>
			</Panel>
			<Panel>
				<Text size="xs" color="lowContrast" monospace>
					size=&quot;lg&quot;
				</Text>
				<Prose size="lg">
					<H2>Editorial reading</H2>
					<P>
						Large prose shifts up one step to <Code>lg</Code> (16/26px) with
						16px block spacing for long-form articles.
					</P>
				</Prose>
			</Panel>
		</Prose>
	)
}
