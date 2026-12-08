import * as stylex from "@stylexjs/stylex"
import { useMemo, useState } from "react"
import { Code } from "../components/Code"
import { FuzzyString } from "../components/FuzzyString"
import { SearchField } from "../components/Input"
import { Prose } from "../components/Prose"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../components/Table"
import { H2, H3, P } from "../components/Typography"
import { textStyles } from "../styles/presets"
import { colors, radius, space } from "../tokens/tokens.stylex"
import { fuzzyMatch, fuzzyMatchScore } from "../utils/fuzzyMatch"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	searchWrap: {
		maxWidth: 280,
		marginBottom: space.s8,
	},
	list: {
		listStyleType: "none",
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
		paddingTop: 0,
		paddingRight: 0,
		paddingBottom: 0,
		paddingLeft: 0,
		display: "flex",
		flexDirection: "column",
		gap: space.s2,
	},
	emptyItem: {
		color: colors.gray10,
		paddingTop: 8,
		paddingRight: 12,
		paddingBottom: 8,
		paddingLeft: 12,
	},
	resultItem: {
		paddingTop: 8,
		paddingRight: 12,
		paddingBottom: 8,
		paddingLeft: 12,
		borderRadius: radius.sm,
		backgroundColor: colors.gray1,
		borderWidth: 1,
		borderStyle: "solid",
		borderColor: colors.border,
	},
})

const staticExamples = [
	{ query: "fz", text: "FuzzyString" },
	{ query: "em", text: "Email client" },
	{ query: "sh", text: "Shadows" },
	{ query: "typ", text: "Typography" },
	{ query: "abc", text: "abc bcd" },
] as const

const searchableItems = [
	"Background color",
	"Buttons",
	"Checkbox",
	"Corner radius",
	"Email client",
	"Focus ring",
	"Form controls",
	"FuzzyString",
	"Icons",
	"Layout utilities",
	"Menu",
	"Motion",
	"Shadows",
	"Sizing",
	"Spacing",
	"Switch",
	"Text",
	"Typography",
]

export function FuzzyStringPage() {
	const [query, setQuery] = useState("em")

	const filteredItems = useMemo(() => {
		if (!query) {
			return searchableItems.map((text) => ({ text, match: undefined }))
		}

		return searchableItems
			.map((text) => ({
				text,
				match: fuzzyMatch(query, text),
			}))
			.filter((item) => item.match !== undefined)
			.sort(
				(a, b) => fuzzyMatchScore(query, b.text) - fuzzyMatchScore(query, a.text),
			)
	}, [query])

	return (
		<Prose style={pageStyles.prose}>
			<H2>FuzzyString</H2>
			<P>
				Matched segments use medium weight (500); skipped characters use muted
				segments.
			</P>

			<H3>Examples</H3>
			<Panel>
				<Table aria-label="FuzzyString examples">
					<TableHeader>
						<TableHead isRowHeader>Query</TableHead>
						<TableHead>Text</TableHead>
						<TableHead>Result</TableHead>
					</TableHeader>
					<TableBody>
						{staticExamples.map((example) => {
							const match = fuzzyMatch(example.query, example.text)
							return (
								<TableRow key={`${example.query}-${example.text}`}>
									<TableCell>
										<Code>{example.query}</Code>
									</TableCell>
									<TableCell>
										<Code>{example.text}</Code>
									</TableCell>
									<TableCell>
										{match ? <FuzzyString match={match} /> : "—"}
									</TableCell>
								</TableRow>
							)
						})}
					</TableBody>
				</Table>
			</Panel>

			<H3>Interactive search</H3>
			<P>Type a query to filter the list below and see live highlighting.</P>
			<div {...stylex.props(styles.searchWrap)}>
				<SearchField
					aria-label="Fuzzy search demo"
					placeholder="Search items…"
					value={query}
					onChange={setQuery}
				/>
			</div>
			<Panel>
				<ul {...stylex.props(styles.list)}>
					{filteredItems.length === 0 ? (
						<li {...stylex.props(textStyles.base, styles.emptyItem)}>
							No matches
						</li>
					) : (
						filteredItems.map((item) => (
							<li
								key={item.text}
								{...stylex.props(textStyles.base, styles.resultItem)}
							>
								{item.match ? (
									<FuzzyString match={item.match} />
								) : (
									item.text
								)}
							</li>
						))
					)}
				</ul>
			</Panel>
		</Prose>
	)
}
