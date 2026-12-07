import * as stylex from "@stylexjs/stylex"
import { Avatar, type AvatarSize } from "../components/Avatar"
import { Code } from "../components/Code"
import { Panel } from "./Panel"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { H2, H3, P } from "../components/Typography"
import { Flex } from "../components/Utils"
import { colors } from "../tokens/tokens.stylex"

const styles = stylex.create({
	sizeItem: { color: colors.gray11 },
})

const sizes: AvatarSize[] = ["2xs", "xs", "sm", "md", "lg", "xl"]
const names = ["Maya Chen", "Noah Williams", "Sofia Patel", "Liam Garcia"]

export function AvatarPage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>Avatar</H2>
			<P>
				Avatars derive initials and a stable color from a person&apos;s name. The
				default size is <Code>sm</Code>.
			</P>

			<H3>Sizes</H3>
			<Panel>
				<Flex row alignItems="center" gap={8}>
					{sizes.map((size) => (
						<Flex
							key={size}
							column
							gap={3}
							alignItems="center"
							style={styles.sizeItem}
						>
							<Avatar name="Maya Chen" size={size} />
							<Code>{size}</Code>
						</Flex>
					))}
				</Flex>
			</Panel>

			<H3>Name colors</H3>
			<Panel>
				<Flex row alignItems="center" gap={12} style={pageStyles.wrap}>
					{names.map((name) => (
						<Flex key={name} row alignItems="center" gap={4}>
							<Avatar name={name} size="lg" />
							<span>{name}</span>
						</Flex>
					))}
				</Flex>
			</Panel>
		</Prose>
	)
}
