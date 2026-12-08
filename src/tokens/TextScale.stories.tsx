import * as stylex from "@stylexjs/stylex"
import type { Meta, StoryObj } from "@storybook/react"
import { useState } from "react"
import { useScale } from "../theme/ThemeContext"
import { Button } from "../components/Button"
import { Text } from "../components/Text"
import { Flex } from "../components/Utils"
import { textSizes, type TextSize } from "../styles/typographyScale"

const meta: Meta = {
	title: "Typography/Text Scale",
}

export default meta
type Story = StoryObj

const storyStyles = stylex.create({
	label: {
		minWidth: 150,
		flexShrink: 0,
	},
})

const details: Record<TextSize, { normal: string; large: string; note?: string }> = {
	"2xs": { normal: "10/14px", large: "12/18px" },
	xs: { normal: "12/18px", large: "15/22px" },
	sm: { normal: "13/20px", large: "16/24px" },
	md: { normal: "14/22px", large: "17/26px" },
	lg: { normal: "16/26px", large: "20/32px", note: "updated line-height" },
	xl: { normal: "22/30px", large: "28/36px" },
	"2xl": { normal: "30/36px", large: "36/43px", note: "new" },
	"3xl": { normal: "48/48px", large: "58/58px", note: "new" },
}

export const FullScale: Story = {
	name: "Shared 2xs–3xl scale",
	parameters: {
		docs: {
			description: {
				story:
					"Toggle between desktop (medium) and touch (large) platform scales to inspect all eight text steps.",
			},
		},
	},
	render: function TextScaleDemo() {
		const { resolvedScale, setPreference } = useScale()
		const [active, setActive] = useState<"medium" | "large">(resolvedScale)

		const pick = (next: "medium" | "large") => {
			setActive(next)
			setPreference(next)
		}

		return (
			<Flex column gap={4}>
				<Flex row gap={2} alignItems="center">
					<Button
						size="sm"
						variant={active === "medium" ? "primary" : "default"}
						onPress={() => pick("medium")}
					>
						Desktop (medium)
					</Button>
					<Button
						size="sm"
						variant={active === "large" ? "primary" : "default"}
						onPress={() => pick("large")}
					>
						Touch (large)
					</Button>
				</Flex>
				<Flex column gap={2}>
					{textSizes.map((size) => {
						const metaRow = details[size]
						const metrics = active === "large" ? metaRow.large : metaRow.normal
						return (
							<Flex key={size} row gap={4} alignItems="baseline">
								<Text
									size="xs"
									color={metaRow.note ? "accent" : "lowContrast"}
									monospace
									style={storyStyles.label}
								>
									{size} · {metrics}
									{metaRow.note ? " *" : ""}
								</Text>
								<Text
									size={size}
									fontWeight={size === "2xl" || size === "3xl" ? 700 : 400}
								>
									Maui typography scale
								</Text>
							</Flex>
						)
					})}
				</Flex>
			</Flex>
		)
	},
}
