import { style, useStyles } from "purse-styles"
import { AiChat } from "../apps/AiChat/AiChat"

export function AiChatPage() {
	const pageClassName = useStyles(pageClass)

	return (
		<div className={pageClassName}>
			<AiChat />
		</div>
	)
}

const pageClass = style({
	height: "100%",
	width: "100%",
	minHeight: 0,
	display: "flex",
	flexDirection: "column",
})
