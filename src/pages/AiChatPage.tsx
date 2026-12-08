import * as stylex from "@stylexjs/stylex"
import { AiChat } from "../apps/AiChat/AiChat"

const styles = stylex.create({
	page: {
		height: "100%",
		width: "100%",
		minHeight: 0,
		display: "flex",
		flexDirection: "column",
	},
})

export function AiChatPage() {
	return (
		<div {...stylex.props(styles.page)}>
			<AiChat />
		</div>
	)
}
