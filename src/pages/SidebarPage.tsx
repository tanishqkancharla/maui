import * as stylex from "@stylexjs/stylex"
import { useState } from "react"
import { Badge } from "../components/Badge"
import { Code } from "../components/Code"
import { Prose } from "../components/Prose"
import { H2, H3, P } from "../components/Typography"
import {
	Archive,
	ArrowDown,
	Clock,
	DotsHorizontal,
	Envelope,
	Pin,
	Search,
	Star,
} from "../icons"
import { Sidebar, SidebarItem, SidebarSection } from "../patterns/Sidebar"
import { layoutStyles, textStyles } from "../styles/presets"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	radius,
	space,
} from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	shell: {
		borderRadius: radius.lg,
		display: "grid",
		gridTemplateColumns: "240px minmax(0, 1fr)",
		minHeight: 520,
	},
	sidebarBrand: {
		display: "flex",
		alignItems: "center",
		gap: space.s3,
		paddingTop: space.s6,
		paddingLeft: space.s4,
		paddingRight: space.s4,
	},
	brandMark: {
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 600,
		color: colors.textOnAccent,
		borderRadius: radius.md,
		display: "grid",
		placeItems: "center",
		width: 28,
		height: 28,
		backgroundColor: colors.accent9,
	},
	brandText: {
		minWidth: 0,
	},
	brandTitle: {
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 600,
		color: colors.textHighContrast,
	},
	brandSubtitle: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 400,
		color: colors.textLowContrast,
	},
	exampleContent: {
		minWidth: 0,
		minHeight: "100%",
	},
	note: {
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textLowContrast,
	},
})

export function SidebarPage() {
	const [selectedItem, setSelectedItem] = useState("overview")

	return (
		<Prose style={pageStyles.proseWide}>
			<H2>Sidebar</H2>
			<P>
				A static desktop sidebar pattern for app navigation. It keeps the public
				API to a side panel, labeled sections, and active navigation items.
			</P>

			<H3>Example</H3>
			<Panel style={styles.shell}>
				<Sidebar aria-label="Project navigation">
					<div {...stylex.props(styles.sidebarBrand)}>
						<div {...stylex.props(styles.brandMark)}>M</div>
						<div {...stylex.props(styles.brandText)}>
							<div
								{...stylex.props(styles.brandTitle, textStyles.truncate)}
							>
								Maui Cloud
							</div>
							<div {...stylex.props(styles.brandSubtitle)}>Production</div>
						</div>
					</div>

					<SidebarSection label="Workspace">
						<SidebarItem
							active={selectedItem === "overview"}
							icon={Pin}
							onClick={() => setSelectedItem("overview")}
						>
							Overview
						</SidebarItem>
						<SidebarItem
							active={selectedItem === "inbox"}
							icon={Envelope}
							onClick={() => setSelectedItem("inbox")}
							trailing={<Badge>12</Badge>}
						>
							Inbox
						</SidebarItem>
						<SidebarItem
							active={selectedItem === "search"}
							icon={Search}
							onClick={() => setSelectedItem("search")}
						>
							Search
						</SidebarItem>
					</SidebarSection>

					<SidebarSection label="Operations">
						<SidebarItem
							active={selectedItem === "deployments"}
							icon={Archive}
							onClick={() => setSelectedItem("deployments")}
							trailing={<Badge>3</Badge>}
						>
							Deployments
						</SidebarItem>
						<SidebarItem
							active={selectedItem === "analytics"}
							icon={Star}
							onClick={() => setSelectedItem("analytics")}
						>
							Analytics
						</SidebarItem>
						<SidebarItem
							active={selectedItem === "audit-log"}
							icon={Clock}
							onClick={() => setSelectedItem("audit-log")}
						>
							Audit log
						</SidebarItem>
					</SidebarSection>

					<SidebarSection label="Account">
						<SidebarItem
							active={selectedItem === "settings"}
							icon={DotsHorizontal}
							onClick={() => setSelectedItem("settings")}
						>
							Settings
						</SidebarItem>
						<SidebarItem
							active={selectedItem === "team-members"}
							icon={ArrowDown}
							onClick={() => setSelectedItem("team-members")}
						>
							Team members
						</SidebarItem>
					</SidebarSection>
				</Sidebar>

				<main
					{...stylex.props(styles.exampleContent)}
					aria-label="Example content area"
				/>
			</Panel>

			<p {...stylex.props(styles.note, layoutStyles.contentWidth)}>
				This intentionally leaves out shadcn&apos;s provider, rail, collapse
				modes, and trigger. Mobile overlay chrome is <Code>Drawer</Code>, a
				separate barrel component — not a Sidebar API.
			</p>
		</Prose>
	)
}
