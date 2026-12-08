/// <reference path="../css-modules.d.ts" />
import "../styles/prose.css"
import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { EditorContent, type EditorContentProps } from "@tiptap/react"
import type { ProseSize } from "../styles/typographyScale"
import { cls } from "../utils/cls"

export type EditorProps = Omit<
	EditorContentProps,
	"size" | "className" | "style"
> & {
	size?: ProseSize
	style?: StyleXStyles
}

const styles = stylex.create({
	root: {
		minWidth: 0,
		width: "100%",
	},
})

/**
 * Maui-styled TipTap surface. Create the editor with TipTap's useEditor;
 * the caller owns extensions, content, events, commands, and lifecycle.
 * Other props target the outer wrapper. Set editable-element attributes
 * through TipTap's editorProps.attributes.
 */
export function Editor({ size = "md", style, ...props }: EditorProps) {
	const rootSx = stylex.props(styles.root, style)
	return (
		<EditorContent
			{...props}
			data-prose-size={size}
			className={cls("maui-editor-prose", "maui-prose-html", rootSx.className)}
			style={rootSx.style}
		/>
	)
}
