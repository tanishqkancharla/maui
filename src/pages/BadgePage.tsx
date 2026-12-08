import * as stylex from "@stylexjs/stylex"
import { Badge } from "../components/Badge"
import { Panel } from "./Panel"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { H2, H3, P } from "../components/Typography"
import { Flex } from "../components/Utils"
import { colors } from "../tokens/tokens.stylex"

const badgePageStyles = stylex.create({
	featured: {
		backgroundColor: colors.accent4,
		color: colors.accent11,
	},
})

export function BadgePage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Badge</H2>
			<P>
				Badges display compact counts or short status labels. Numeric content uses
				tabular figures to remain stable as values change.
			</P>

			<H3>Examples</H3>
			<Panel>
				<Flex row alignItems="center" gap={6}>
					<Badge>1</Badge>
					<Badge>12</Badge>
					<Badge>999+</Badge>
					<Badge>New</Badge>
					<Badge>Beta</Badge>
				</Flex>
			</Panel>

			<H3>Custom color</H3>
			<Panel>
				<Badge style={badgePageStyles.featured}>Featured</Badge>
			</Panel>
		</Prose>
	)
}
