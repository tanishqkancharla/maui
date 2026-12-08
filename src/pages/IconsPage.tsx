import * as stylex from "@stylexjs/stylex"
import type React from "react"
import { useMemo, useState } from "react"
import { Code } from "../components/Code"
import { CodeBlock } from "../components/CodeBlock"
import { Icons, type IconProps, type IconSize } from "../components/Icons"
import { SearchField } from "../components/Input"
import { Prose } from "../components/Prose"
import { H2, H3, H4, P } from "../components/Typography"
import {
	textColorStyleMap,
	textSansStyles,
	textSizeStyleMap,
	textWeightStyleMap,
} from "../styles/presets"
import { colors, radius, space } from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	sizesPanel: {
		marginTop: space.s8,
	},
	sizesGrid: {
		display: "grid",
		gap: space.s6,
	},
	catalogGrid: {
		display: "grid",
		gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
		gap: space.s6,
	},
	sizeRow: {
		display: "grid",
		gap: space.s3,
	},
	sizePreview: {
		display: "flex",
		alignItems: "center",
		paddingTop: space.s6,
		paddingRight: space.s6,
		paddingBottom: space.s6,
		paddingLeft: space.s6,
		borderRadius: radius.md,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		backgroundColor: colors.gray3,
	},
	catalogTile: {
		paddingTop: space.s6,
		paddingRight: space.s6,
		paddingBottom: space.s6,
		paddingLeft: space.s6,
		borderRadius: radius.md,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.outline,
		backgroundColor: colors.gray1,
	},
	catalogPreview: {
		display: "flex",
		alignItems: "center",
		minWidth: 0,
		gap: 4,
	},
	iconColor: {
		color: colors.gray12,
	},
	tileLabel: {
		overflowWrap: "anywhere",
	},
})

/** Preview-only gap between icon and label — scales with size. */
const previewGapStyles = stylex.create({
	"2xs": { gap: 2 },
	xs: { gap: 2 },
	sm: { gap: 4 },
	md: { gap: 4 },
	lg: { gap: 6 },
	xl: { gap: 6 },
})

const iconEntries = Object.entries(Icons) as [
	keyof typeof Icons,
	React.ComponentType<IconProps>,
][]

const iconSizes: IconSize[] = ["2xs", "xs", "sm", "md", "lg", "xl"]

export function IconsPage() {
	const [query, setQuery] = useState("")
	const filtered = useMemo(() => {
		const needle = query.trim().toLowerCase()
		if (!needle) return iconEntries
		return iconEntries.filter(([name]) => name.toLowerCase().includes(needle))
	}, [query])

	return (
		<Prose style={pageStyles.prose}>
			<H2>Icons</H2>
			<P>
				{iconEntries.length} SVG icons. Import a named icon so unused artwork
				is tree-shaken. <Code>Icons.Name</Code> is a convenience namespace and
				pulls the full set.
			</P>
			<CodeBlock lang="tsx">{`import { Search, Plus } from "@tanishqkancharla/maui"

<Search size="sm" />
<Plus size="md" />`}</CodeBlock>
			<P>
				Artwork is 24×24 and uses <Code>currentColor</Code>. Set{" "}
				<Code>size</Code> to the same t-shirt scale as <Code>Text</Code>.
				Default is <Code>sm</Code> (16px medium / 20px large).
			</P>
			<P>
				A few icon names collide with other Maui exports (
				<Code>Text</Code>, <Code>Badge</Code>, <Code>Switch</Code>, …). Those
				are available as <Code>TextIcon</Code> from the root, as{" "}
				<Code>Icons.Text</Code>, or from{" "}
				<Code>@tanishqkancharla/maui/icons</Code>.
			</P>

			<H3>Sizes</H3>
			<P>
				Pair each icon size with the matching text size so labels and icons
				share one scale. Dimensions below show medium / large platform scales.
			</P>
			<CodeBlock lang="tsx">{`<Search size="sm" />
<Text size="sm">Search mail</Text>`}</CodeBlock>
			<Panel style={styles.sizesPanel}>
				<div {...stylex.props(styles.sizesGrid)}>
					{iconSizes.map((size) => (
						<SizePreview key={size} size={size} />
					))}
				</div>
			</Panel>

			<H3>Catalog</H3>
			<H4>Default preview</H4>
			<P>
				Catalog tiles use <Code>size="sm"</Code> next to{" "}
				<Code>fontSize.sm</Code> labels.
			</P>
			<SearchField
				aria-label="Filter icons"
				placeholder="Filter icons"
				value={query}
				onChange={setQuery}
			/>
			<P>
				{filtered.length === iconEntries.length
					? `${iconEntries.length} icons`
					: `${filtered.length} of ${iconEntries.length} icons`}
			</P>
			<Panel>
				<div {...stylex.props(styles.catalogGrid)}>
					{filtered.map(([name, Icon]) => (
						<CatalogTile key={name} name={name} Icon={Icon} />
					))}
				</div>
			</Panel>
		</Prose>
	)
}

function SizePreview(props: { size: IconSize }) {
	return (
		<div {...stylex.props(styles.sizeRow)}>
			<Code
				style={[
					textSansStyles.root,
					textSizeStyleMap.xs,
					textWeightStyleMap[400],
					textColorStyleMap.lowContrast,
				]}
			>
				{props.size} · icon {iconSizeDetails[props.size]} · text{" "}
				{textSizeDetails[props.size]}
			</Code>
			<div {...stylex.props(styles.sizePreview, previewGapStyles[props.size])}>
				<Icons.Search size={props.size} {...stylex.props(styles.iconColor)} />
				<span
					{...stylex.props(
						textSansStyles.root,
						textSizeStyleMap[props.size],
						textWeightStyleMap[400],
						textColorStyleMap.highContrast,
					)}
				>
					Search mail
				</span>
			</div>
		</div>
	)
}

function CatalogTile(props: {
	name: string
	Icon: React.ComponentType<IconProps>
}) {
	return (
		<div {...stylex.props(styles.catalogTile)}>
			<div {...stylex.props(styles.catalogPreview)}>
				<props.Icon size="sm" {...stylex.props(styles.iconColor)} />
				<span
					{...stylex.props(
						textSansStyles.root,
						textSizeStyleMap.sm,
						textWeightStyleMap[400],
						textColorStyleMap.lowContrast,
						styles.tileLabel,
					)}
				>
					{props.name}
				</span>
			</div>
		</div>
	)
}

const textSizeDetails: Record<IconSize, string> = {
	"2xs": "10 / 12px",
	xs: "12 / 15px",
	sm: "13 / 16px",
	md: "14 / 17px",
	lg: "16 / 20px",
	xl: "22 / 28px",
}

const iconSizeDetails: Record<IconSize, string> = {
	"2xs": "12 / 16px",
	xs: "14 / 18px",
	sm: "16 / 20px",
	md: "18 / 24px",
	lg: "20 / 26px",
	xl: "24 / 30px",
}
