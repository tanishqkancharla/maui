import * as stylex from "@stylexjs/stylex"
import { Code, Kbd } from "../components/Code"
import { CodeBlock } from "../components/CodeBlock"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../components/Table"
import { H2, H3, H4, Link, P } from "../components/Typography"
import { Flex } from "../components/Utils"
import { useTheme } from "../theme/ThemeContext"
import { fonts, space } from "../tokens/tokens.stylex"
import { mauiThemeTokens } from "../utils/mauiShikiTheme"

const styles = stylex.create({
	sample: (color: string) => ({
		color,
		fontFamily: fonts.mono,
	}),
	bottomSnippet: {
		marginTop: space.s8,
	},
})

const typescriptExample = `import * as stylex from "@stylexjs/stylex"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
} from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	panel: {
		fontFamily: fonts.mono,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		color: colors.textHighContrast,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
	},
})`

const tsxExample = `export function Greeting(props: { name: string }) {
	return (
		<p {...stylex.props(styles.label)}>
			Hello, {props.name}
		</p>
	)
}`

const cssExample = `.maui-code-block .shiki {
	background-color: transparent;
	tab-size: 2;
}`

const jsonExample = (theme: "light" | "dark") => `{
	"name": "maui",
	"type": "${theme}"
}`

export function CodePage() {
	const { resolvedTheme } = useTheme()
	const themeTokens = mauiThemeTokens[resolvedTheme]

	return (
		<Prose style={pageStyles.prose}>
			<H2>Code</H2>
			<P>
				Inline <Code>Code</Code>, keyboard <Code>Kbd</Code>, and syntax-highlighted{" "}
				<Code>CodeBlock</Code> snippets. Marks use <Code>colors.gray3</Code> and{" "}
				<Code>radius.sm</Code>.
			</P>

			<H3>Inline code</H3>
			<P>
				<Code>Code</Code> is one type size smaller than surrounding text.
				Define styles with <Code>stylex.create</Code>, then pass{" "}
				<Code>{`style={styles.panel}`}</Code> to Maui components or spread{" "}
				<Code>stylex.props(...)</Code> on native elements.
			</P>
			<CodeBlock lang="tsx">{`<Code>colors.bgElement</Code>`}</CodeBlock>

			<H3>Keyboard</H3>
			<P>
				<Code>Kbd</Code> uses <Code>fontSize.xs</Code>,{" "}
				<Code>colors.textLowContrast</Code>, and <Code>3px</Code> inline
				padding.
			</P>
			<Flex row alignItems="center" gap={4}>
				<Kbd>⌘</Kbd>
				<Kbd>K</Kbd>
				<Kbd>T</Kbd>
				<Kbd>←</Kbd>
				<Kbd>→</Kbd>
				<Kbd>Esc</Kbd>
			</Flex>
			<CodeBlock lang="tsx">{`<Kbd>⌘</Kbd>
<Kbd>K</Kbd>`}</CodeBlock>

			<H3>Code block</H3>
			<P>
				<Code>CodeBlock</Code> renders syntax-highlighted snippets with Shiki
				using the Maui theme. Pass a <Code>lang</Code> prop for the language id
				and plain text as children.
			</P>
			<CodeBlock lang="tsx">{`<CodeBlock lang="typescript">{\`const x = 1\`}</CodeBlock>`}</CodeBlock>

			<H4>TypeScript</H4>
			<CodeBlock lang="typescript">{typescriptExample}</CodeBlock>

			<H4>TSX</H4>
			<CodeBlock lang="tsx">{tsxExample}</CodeBlock>

			<H4>CSS</H4>
			<CodeBlock lang="css">{cssExample}</CodeBlock>

			<H4>JSON</H4>
			<CodeBlock lang="json">{jsonExample(resolvedTheme)}</CodeBlock>

			<H3>Maui Shiki theme</H3>
			<P>
				Based on{" "}
				<Link href="https://github.com/rsms/sublime-theme">
					rsms/sublime-theme
				</Link>{" "}
				(rsms-dark), adapted to Maui foreground and accent colors. JSX tags
				use accent (teal in light, violet in dark), attributes use gray, and
				strings use blue in light and green in dark.
			</P>

			<Table aria-label="Maui Shiki theme tokens">
				<TableHeader>
					<TableHead isRowHeader>Role</TableHead>
					<TableHead>Sublime scope</TableHead>
					<TableHead>Color</TableHead>
					<TableHead>Sample</TableHead>
				</TableHeader>
				<TableBody>
					{themeTokens.map((token) => (
						<TableRow key={token.role}>
							<TableCell>{token.role}</TableCell>
							<TableCell>
								<Code>{token.sublime}</Code>
							</TableCell>
							<TableCell>
								<Code>{token.color}</Code>
							</TableCell>
							<TableCell>
								<span {...stylex.props(styles.sample(token.color))}>Ag</span>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>

			<div {...stylex.props(styles.bottomSnippet)}>
				<CodeBlock lang="typescript">{typescriptExample}</CodeBlock>
			</div>
		</Prose>
	)
}
