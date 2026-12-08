/// <reference types="vite/client" />
import * as stylex from "@stylexjs/stylex"
import { setProjectAnnotations } from "@storybook/react"
import { PreviewRoute } from "product-doc/preview"
import { useEffect } from "react"
import { createRoot } from "react-dom/client"
import { MauiProvider } from "./MauiProvider"
import { useTheme } from "./theme/ThemeContext"
import { colors } from "./tokens/tokens.stylex"

const styles = stylex.create({
	shell: {
		paddingTop: 20,
		paddingRight: 20,
		paddingBottom: 20,
		paddingLeft: 20,
		backgroundColor: colors.bgApp,
	},
})

function StoryShell({
	theme,
	children,
}: {
	theme: "light" | "dark"
	children: React.ReactNode
}) {
	const { setPreference } = useTheme()
	useEffect(() => {
		setPreference(theme)
	}, [setPreference, theme])

	return <div {...stylex.props(styles.shell)}>{children}</div>
}

setProjectAnnotations([
	{
		decorators: [
			(Story, context) => {
				const theme =
					context.parameters?.theme === "dark" ? "dark" : "light"
				return (
					<MauiProvider>
						<StoryShell theme={theme}>
							<Story />
						</StoryShell>
					</MauiProvider>
				)
			},
		],
	},
])

const stories = import.meta.glob("./**/*.stories.tsx", { eager: true })
createRoot(document.getElementById("root")!).render(
	<PreviewRoute stories={stories} />,
)
