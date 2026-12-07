/// <reference types="vite/client" />
import { setProjectAnnotations } from "@storybook/react"
import { PreviewRoute } from "product-doc/preview"
import { useEffect } from "react"
import { createRoot } from "react-dom/client"
import { MauiProvider } from "./MauiProvider"
import { useTheme } from "./theme/ThemeContext"
import { backgroundColor } from "./tokens/background"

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

	return (
		<div style={{ padding: "20px", backgroundColor: backgroundColor.app }}>
			{children}
		</div>
	)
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
