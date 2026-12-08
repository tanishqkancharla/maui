import * as stylex from "@stylexjs/stylex"
import { useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Button } from "../components/Button"
import { Code } from "../components/Code"
import { Editor } from "../components/Editor"
import { MarkdownEditor } from "../components/MarkdownEditor"
import { Panel } from "./Panel"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { H2, H3, P } from "../components/Typography"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"

const demoMarkdown = `## Draft a reply

Type \`**bold**\` or start a line with \`-\` for a list.

- Ship the inbox pattern
- Wire TipTap markdown
- Stream the assistant reply
`

const styles = stylex.create({
	hint: {
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 400,
		color: colors.textLowContrast,
		marginTop: 0,
		marginRight: 0,
		marginBottom: 12,
		marginLeft: 0,
	},
	demoShell: {
		borderRadius: radius.lg,
		paddingInline: space.s4,
		paddingBlock: space.s3,
		backgroundColor: colors.bgElement,
		minWidth: 0,
		outline: {
			default: null,
			":focus-within": "none",
		},
		position: {
			default: null,
			":focus-within": "relative",
		},
		zIndex: {
			default: null,
			":focus-within": 1,
		},
		boxShadow: {
			default: shadows.subtle,
			":focus-within": `${shadows.focusRing}, ${shadows.subtle}`,
		},
	},
})

export function EditorPage() {
	const editor = useEditor({
		extensions: [StarterKit.configure({ heading: { levels: [2] } })],
		content:
			"<p>This editor uses a caller-owned TipTap instance. Select text and toggle bold.</p>",
		immediatelyRender: false,
		editorProps: { attributes: { "aria-label": "Custom editor demo" } },
	})

	return (
		<Prose style={pageStyles.proseWide}>
			<H2>Editor</H2>
			<P>
				<Code>Editor</Code> is a Maui-styled surface for an instance created
				with TipTap’s <Code>useEditor</Code>. You own the extensions, content
				format, events, and commands. Import it from <Code>maui/editor</Code>.
			</P>
			<P>
				<Code>MarkdownEditor</Code> builds on that surface with StarterKit,
				Markdown, and Placeholder. Import it from{" "}
				<Code>maui/markdown-editor</Code>. Both leave padding, elevation, and
				actions to a wrapper. TipTap is an optional peer dependency; install it
				when using either editor.
			</P>

			<H3>Custom editor</H3>
			<Panel>
				<Button onClick={() => editor?.chain().focus().toggleBold().run()}>
					Toggle bold
				</Button>
				<div {...stylex.props(styles.demoShell)}>
					<Editor editor={editor} />
				</div>
			</Panel>

			<H3>Markdown editor</H3>
			<Panel>
				<p {...stylex.props(styles.hint)}>
					Try markdown shortcuts: <Code>#</Code> heading, <Code>**</Code> bold,{" "}
					<Code>-</Code> list, <Code>&gt;</Code> quote. ⌘/Ctrl+Enter submits in
					the chat app.
				</p>
				<div {...stylex.props(styles.demoShell)}>
					<MarkdownEditor
						initialContent={demoMarkdown}
						aria-label="Markdown editor demo"
					/>
				</div>
			</Panel>
		</Prose>
	)
}
