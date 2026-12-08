import * as radix from "@radix-ui/colors"
import * as stylex from "@stylexjs/stylex"
import { useEffect, useState } from "react"
import { Code } from "../components/Code"
import { CodeBlock } from "../components/CodeBlock"
import { Prose } from "../components/Prose"
import { Text } from "../components/Text"
import { H2, H3, H4, P } from "../components/Typography"
import { Flex } from "../components/Utils"
import {
	paletteNames,
	scaleSteps,
	type PaletteName,
} from "../styles/colorNames"
import { useTheme } from "../theme/ThemeContext"
import { colors, radius } from "../tokens/tokens.stylex"
import { Panel } from "./Panel"

const styles = stylex.create({
	panel: {
		marginTop: 16,
		marginBottom: 24,
	},
	demoBox: {
		backgroundColor: colors.gray3,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.gray6,
		borderRadius: radius.md,
		boxShadow: `0 0 0 1px ${colors.accent8} inset`,
		color: colors.gray12,
		paddingTop: 12,
		paddingRight: 12,
		paddingBottom: 12,
		paddingLeft: 12,
	},
	semanticRow: {
		alignItems: "flex-start",
		flexWrap: "wrap",
	},
	group: {
		minWidth: 260,
	},
	anywhere: {
		overflowWrap: "anywhere",
	},
	tokenRow: {
		display: "grid",
		gridTemplateColumns: "32px minmax(0, 1fr)",
		alignItems: "center",
		gap: 10,
	},
	swatch: (bg: string) => ({
		width: 32,
		height: 32,
		borderRadius: 3,
		boxShadow: `0 0 0 1px ${colors.outline} inset`,
		backgroundColor: bg,
	}),
	tokenMeta: {
		display: "grid",
		gap: 2,
		justifyItems: "start",
	},
	scaleBar: {
		display: "flex",
		height: 16,
		marginTop: 4,
		borderRadius: 4,
		overflow: "hidden",
		boxShadow: `0 0 0 1px ${colors.outline} inset`,
	},
	scaleCell: (bg: string) => ({
		flexGrow: 1,
		backgroundColor: bg,
	}),
})

type SemanticPrefix = "accent" | "accentA" | "gray" | "grayA"

const semanticScales: { name: string; prefix: SemanticPrefix }[] = [
	{ name: "Accent", prefix: "accent" },
	{ name: "Accent alpha", prefix: "accentA" },
	{ name: "Gray", prefix: "gray" },
	{ name: "Gray alpha", prefix: "grayA" },
]

export function ColorTokenPage() {
	return (
		<Prose>
			<H2>Color Tokens</H2>
			<P>
				<Code>colors</Code> from <Code>@tanishqkancharla/maui/tokens.stylex</Code>{" "}
				exposes flat StyleX CSS variables for Maui&apos;s semantic scales (
				<Code>accent1</Code>–<Code>accent12</Code>, <Code>gray1</Code>–
				<Code>gray12</Code>, plus alpha scales and semantic surface/text roles).
				Light/dark values switch automatically via{" "}
				<Code>prefers-color-scheme</Code> and <Code>ThemeProvider</Code>.
			</P>

			<CodeBlock lang="typescript">{`import * as stylex from "@stylexjs/stylex"
import { colors } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	card: {
		color: colors.gray12,
		backgroundColor: colors.gray2,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.gray6,
		boxShadow: \`0 0 0 1px \${colors.accent8} inset\`,
	},
})`}</CodeBlock>

			<Panel style={styles.panel}>
				<div {...stylex.props(styles.demoBox)}>Using exported color tokens</div>
			</Panel>

			<H3>Semantic</H3>
			<Flex row gap={16} style={styles.semanticRow}>
				{semanticScales.map((group) => (
					<div key={group.name} {...stylex.props(styles.group)}>
						<H4>{group.name}</H4>
						<Flex column gap={4}>
							{scaleSteps.map((step) => (
								<ColorToken
									key={`${group.prefix}${step}`}
									prefix={group.prefix}
									step={step}
								/>
							))}
						</Flex>
					</div>
				))}
			</Flex>

			<H3>Palettes</H3>
			<P>
				Solid and alpha scales for every Radix color.{" "}
				<Code>variantColor="blue"</Code> on Button resolves the Radix{" "}
				<Code>blue</Code> scale. Hex and <Code>rgb()</Code> strings are used as
				an opaque fill.
			</P>
			<Flex column gap={6}>
				{paletteNames.map((name) => (
					<PaletteStrip key={name} name={name} />
				))}
			</Flex>
		</Prose>
	)
}

function getRadixValues(
	name: PaletteName,
	dark: boolean,
	alpha: boolean,
): string[] {
	const key = (
		dark ? (alpha ? `${name}DarkA` : `${name}Dark`) : alpha ? `${name}A` : name
	) as keyof typeof radix
	const scale = radix[key] as Record<string, string>
	const prefix = alpha ? `${name}A` : name
	return scaleSteps.map((step) => scale[`${prefix}${step}`] ?? "transparent")
}

function PaletteStrip(props: { name: PaletteName }) {
	const { resolvedTheme } = useTheme()
	const dark = resolvedTheme === "dark"
	const solid = getRadixValues(props.name, dark, false)
	const alpha = getRadixValues(props.name, dark, true)

	return (
		<div>
			<Code>{props.name}</Code>
			<ScaleBar values={solid} />
			<ScaleBar values={alpha} />
		</div>
	)
}

function ScaleBar(props: { values: string[] }) {
	return (
		<div {...stylex.props(styles.scaleBar)}>
			{props.values.map((color, i) => (
				<div
					key={i}
					title={`${i + 1}`}
					{...stylex.props(styles.scaleCell(color))}
				/>
			))}
		</div>
	)
}

function ColorToken(props: {
	prefix: SemanticPrefix
	step: (typeof scaleSteps)[number]
}) {
	const tokenName = `${props.prefix}${props.step}` as const
	const tokenKey = tokenName as keyof typeof colors
	const value = colors[tokenKey] as unknown as string
	const label = `colors.${tokenName}`

	return (
		<div {...stylex.props(styles.tokenRow)}>
			<div {...stylex.props(styles.swatch(value))} />
			<div {...stylex.props(styles.tokenMeta)}>
				<Text monospace>{label}</Text>
				<Text monospace color="lowContrast" style={styles.anywhere}>
					<ResolvedColorValue cssVar={value} />
				</Text>
			</div>
		</div>
	)
}

function ResolvedColorValue(props: { cssVar: string }) {
	const [value, setValue] = useState(props.cssVar)
	const { resolvedTheme } = useTheme()

	useEffect(() => {
		const match = /^var\((--[^)]+)\)$/.exec(props.cssVar)
		if (!match) {
			setValue(props.cssVar)
			return
		}

		const cssVariable = match[1]
		if (cssVariable === undefined) {
			setValue(props.cssVar)
			return
		}

		const nextValue = getComputedStyle(document.documentElement)
			.getPropertyValue(cssVariable)
			.trim()

		if (nextValue) {
			setValue(nextValue)
		}
	}, [props.cssVar, resolvedTheme])

	return value
}
