import { Drawer as BaseDrawer } from "@base-ui/react/drawer"
import { Sheet as SilkSheet } from "@silk-hq/components"
import "@silk-hq/components/layered-styles.css"
import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { useEffect, useState, type HTMLAttributes } from "react"
import { Badge } from "../components/Badge"
import { Button } from "../components/Button"
import { Code } from "../components/Code"
import { CodeBlock } from "../components/CodeBlock"
import { Drawer } from "../components/Drawer"
import { Prose } from "../components/Prose"
import { H2, H3, P } from "../components/Typography"
import { Flex } from "../components/Utils"
import { Archive, Envelope, Menu, Pin, Search, Star } from "../icons"
import { Sidebar, SidebarItem, SidebarSection } from "../patterns/Sidebar"
import { layoutStyles, visuallyHiddenStyles } from "../styles/presets"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	radius,
	shadows,
	space,
} from "../tokens/tokens.stylex"
import { pageStyles } from "./pageStyles"
import { Panel } from "./Panel"

const styles = stylex.create({
	tallList: {
		minHeight: "140vh",
	},
	playground: {
		borderRadius: radius.lg,
		display: "flex",
		flexDirection: "column",
		minHeight: 220,
		paddingTop: space.s4,
		paddingRight: space.s4,
		paddingBottom: space.s4,
		paddingLeft: space.s4,
	},
	playgroundBar: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: space.s2,
		minHeight: 36,
	},
	playgroundTitle: {
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 600,
		color: colors.textHighContrast,
	},
	note: {
		fontFamily: fonts.sans,
		fontSize: fontSize.md,
		lineHeight: lineHeight.md,
		fontWeight: 400,
		color: colors.textLowContrast,
	},
	comparisonActions: {
		display: "flex",
		alignItems: "center",
		flexWrap: "wrap",
		gap: space.s4,
	},
	comparisonBackdrop: {
		position: "fixed",
		top: 0,
		right: 0,
		bottom: 0,
		left: 0,
		zIndex: 80,
		backgroundColor: "rgb(0 0 0 / 0.34)",
		opacity: "calc(1 - var(--drawer-swipe-progress, 0))",
		transitionProperty: "opacity",
		transitionDuration: "400ms",
		transitionTimingFunction: "ease-out",
	},
	comparisonBackdropHidden: {
		opacity: 0,
	},
	comparisonBackdropSwiping: {
		transitionDuration: "0ms",
	},
	baseViewport: {
		position: "fixed",
		top: 0,
		right: 0,
		bottom: 0,
		left: 0,
		zIndex: 81,
		pointerEvents: "none",
		overflow: "hidden",
	},
	basePopup: {
		position: "absolute",
		top: 0,
		bottom: 0,
		left: 0,
		outline: "none",
		pointerEvents: "auto",
		width: "min(240px, 85vw)",
		height: "100%",
		backgroundColor: colors.bgElement,
		boxShadow: shadows.strong,
		transform: "translateX(var(--drawer-swipe-movement-x, 0px))",
		transitionProperty: "transform",
		transitionDuration: "calc(var(--drawer-swipe-strength, 1) * 400ms)",
		transitionTimingFunction: "ease-out",
	},
	basePopupHidden: {
		transform: "translateX(-100%)",
	},
	basePopupSwiping: {
		transitionDuration: "0ms",
		userSelect: "none",
	},
	comparisonContent: {
		height: "100%",
		overflow: "hidden",
	},
	comparisonSidebar: {
		height: "100%",
		width: "100%",
		minWidth: 0,
		borderRadius: 0,
		boxShadow: "none",
		overflowY: "auto",
	},
	silkView: {
		zIndex: 90,
	},
	silkBackdrop: {
		backgroundColor: "black",
	},
	silkContent: {
		width: "min(240px, 85vw)",
		height: "100%",
		backgroundColor: "transparent",
		boxShadow: shadows.strong,
	},
	silkBackground: {
		backgroundColor: colors.bgElement,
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
})

export function DrawerPage() {
	const [startOpen, setStartOpen] = useState(false)
	const [endOpen, setEndOpen] = useState(false)
	const [scrollOpen, setScrollOpen] = useState(false)
	const [shadcnOpen, setShadcnOpen] = useState(false)
	const [silkOpen, setSilkOpen] = useState(false)
	const [selectedItem, setSelectedItem] = useState("overview")

	useEffect(() => {
		// Base UI's Drawer requires a positioned body to cover a scrolled viewport
		// correctly in iOS Safari. Keep that requirement local to this gallery page.
		const previousPosition = document.body.style.position
		document.body.style.position = "relative"
		return () => {
			document.body.style.position = previousPosition
		}
	}, [])

	function selectAndClose(id: string, close: (open: boolean) => void) {
		setSelectedItem(id)
		close(false)
	}

	return (
		<Prose style={pageStyles.prose}>
			<H2>Drawer</H2>
			<P>
				A RAC modal overlay that slides in from a logical edge. It is the mobile
				shell for nav — not a <Code>Sidebar</Code> prop and not a retrofit of
				click-only <Code>Overlay</Code> / <Code>Dialog</Code>. Open with a
				button. Dismiss by swiping toward the edge, tapping the scrim, or
				pressing Escape. There is no edge-swipe-to-open.
			</P>

			<H3>Start</H3>
			<P>
				<Code>side=&quot;start&quot;</Code> (default). Width is 240px, capped at
				85vw. Children are the panel — wrap the existing Sidebar recipe, or any
				nav.
			</P>
			<Panel style={styles.playground}>
				<div {...stylex.props(styles.playgroundBar)}>
					<Button
						variant="quiet"
						aria-label="Open navigation"
						onPress={() => setStartOpen(true)}
					>
						<Menu size="sm" />
					</Button>
					<span {...stylex.props(styles.playgroundTitle)}>Workspace</span>
				</div>
				<Drawer
					isOpen={startOpen}
					onOpenChange={setStartOpen}
					side="start"
					aria-label="Navigation"
				>
					<ExampleSidebar
						selectedItem={selectedItem}
						onSelect={(id) => selectAndClose(id, setStartOpen)}
					/>
				</Drawer>
			</Panel>

			<H3>End</H3>
			<P>
				<Code>side=&quot;end&quot;</Code> slides from the inline-end edge (LTR
				right). <Code>useLocale</Code> maps the logical side.
			</P>
			<Flex row alignItems="center" gap={4}>
				<Button onPress={() => setEndOpen(true)}>Open end drawer</Button>
			</Flex>
			<Drawer
				isOpen={endOpen}
				onOpenChange={setEndOpen}
				side="end"
				aria-label="Filters"
			>
				<ExampleSidebar
					selectedItem={selectedItem}
					onSelect={(id) => selectAndClose(id, setEndOpen)}
				/>
			</Drawer>

			<H3>Nested scroll</H3>
			<P>
				Vertical lists inside the panel scroll. Horizontal drag-to-dismiss
				starts only after a clear X-axis intent, so a vertical fling is not
				stolen.
			</P>
			<Button onPress={() => setScrollOpen(true)}>
				Open drawer with a long list
			</Button>
			<Drawer
				isOpen={scrollOpen}
				onOpenChange={setScrollOpen}
				aria-label="Sections"
			>
				<Flex column gap={2} p={4} style={styles.tallList}>
					{longList.map((label) => (
						<Button
							key={label}
							variant="quiet"
							onPress={() => setScrollOpen(false)}
						>
							{label}
						</Button>
					))}
				</Flex>
			</Drawer>

			<H3>Library comparison</H3>
			<P>
				These use the same 240px navigation content for an apples-to-apples
				gesture test. The shadcn example uses its current Base UI Drawer
				foundation; the Silk example uses Silk Sheet directly. Swipe each panel
				toward the left edge, tap the scrim, or press Escape.
			</P>
			<div {...stylex.props(styles.comparisonActions)}>
				<Button onPress={() => setShadcnOpen(true)}>
					Open shadcn / Base UI
				</Button>
				<Button onPress={() => setSilkOpen(true)}>Open Silk Sheet</Button>
			</div>
			<ShadcnDrawerComparison
				open={shadcnOpen}
				onOpenChange={setShadcnOpen}
				selectedItem={selectedItem}
				onSelect={(id) => selectAndClose(id, setShadcnOpen)}
			/>
			<SilkSheetComparison
				open={silkOpen}
				onOpenChange={setSilkOpen}
				selectedItem={selectedItem}
				onSelect={(id) => selectAndClose(id, setSilkOpen)}
			/>
			<p {...stylex.props(styles.note, layoutStyles.contentWidth)}>
				These are comparison-only gallery dependencies, not additions to Maui’s
				public component API. Silk is declared as non-commercial for this local
				open-source evaluation.
			</p>

			<H3>Usage</H3>
			<CodeBlock lang="tsx">{`const [open, setOpen] = useState(false)

<Button variant="quiet" aria-label="Open navigation" onPress={() => setOpen(true)}>
  <Menu size="sm" />
</Button>

<Drawer
  isOpen={open}
  onOpenChange={setOpen}
  side="start"
  aria-label="Navigation"
>
  <Sidebar>{/* existing pattern */}</Sidebar>
</Drawer>`}</CodeBlock>
			<p {...stylex.props(styles.note, layoutStyles.contentWidth)}>
				Public API is RAC <Code>isOpen</Code> / <Code>defaultOpen</Code> /{" "}
				<Code>onOpenChange</Code>, <Code>side</Code>, <Code>isDismissable</Code>{" "}
				(default true), and panel children. Gestures, snap points, cookies,
				breakpoint hooks, and Trigger / Header / Footer / Rail stay out. Reduced
				motion is opacity-only, matching Crossfade’s{" "}
				<Code>useReducedMotion</Code>.
			</p>
		</Prose>
	)
}

type ComparisonDrawerProps = {
	open: boolean
	onOpenChange: (open: boolean) => void
	selectedItem: string
	onSelect: (id: string) => void
}

function BasePopupBridge(props: {
	popupProps: HTMLAttributes<HTMLDivElement>
	swiping: boolean
	onSwipingChange: (swiping: boolean) => void
}) {
	useEffect(() => {
		props.onSwipingChange(props.swiping)
	}, [props.swiping, props.onSwipingChange])

	return <div {...props.popupProps} />
}

function ShadcnDrawerComparison(props: ComparisonDrawerProps) {
	const [isSwiping, setIsSwiping] = useState(false)

	return (
		<BaseDrawer.Root
			open={props.open}
			onOpenChange={props.onOpenChange}
			swipeDirection="left"
		>
			<BaseDrawer.Portal>
				<BaseDrawer.Backdrop
					className={(state) =>
						stylex.props(
							styles.comparisonBackdrop,
							(state.transitionStatus === "starting" ||
								state.transitionStatus === "ending") &&
								styles.comparisonBackdropHidden,
							isSwiping && styles.comparisonBackdropSwiping,
						).className
					}
				/>
				<BaseDrawer.Viewport
					className={stylex.props(styles.baseViewport).className}
				>
					<BaseDrawer.Popup
						className={(state) =>
							stylex.props(
								styles.basePopup,
								(state.transitionStatus === "starting" ||
									state.transitionStatus === "ending") &&
									styles.basePopupHidden,
								state.swiping && styles.basePopupSwiping,
							).className
						}
						render={(popupProps, state) => (
							<BasePopupBridge
								popupProps={popupProps}
								swiping={state.swiping}
								onSwipingChange={setIsSwiping}
							/>
						)}
					>
						<BaseDrawer.Content
							className={stylex.props(styles.comparisonContent).className}
						>
							<BaseDrawer.Title
								className={stylex.props(visuallyHiddenStyles.root).className}
							>
								shadcn navigation
							</BaseDrawer.Title>
							<BaseDrawer.Description
								className={stylex.props(visuallyHiddenStyles.root).className}
							>
								Base UI-powered side drawer comparison
							</BaseDrawer.Description>
							<ExampleSidebar
								style={styles.comparisonSidebar}
								selectedItem={props.selectedItem}
								onSelect={props.onSelect}
							/>
						</BaseDrawer.Content>
					</BaseDrawer.Popup>
				</BaseDrawer.Viewport>
			</BaseDrawer.Portal>
		</BaseDrawer.Root>
	)
}

function SilkSheetComparison(props: ComparisonDrawerProps) {
	return (
		<SilkSheet.Root
			license="non-commercial"
			sheetRole="dialog"
			presented={props.open}
			onPresentedChange={props.onOpenChange}
			style={{ display: "contents" }}
		>
			<SilkSheet.Portal>
				<SilkSheet.View
					className={stylex.props(styles.silkView).className}
					contentPlacement="left"
					tracks="left"
					nativeEdgeSwipePrevention
				>
					<SilkSheet.Backdrop
						className={stylex.props(styles.silkBackdrop).className}
					/>
					<SilkSheet.Content
						className={stylex.props(styles.silkContent).className}
					>
						<SilkSheet.BleedingBackground
							className={stylex.props(styles.silkBackground).className}
						/>
						<SilkSheet.Title
							className={stylex.props(visuallyHiddenStyles.root).className}
						>
							Silk navigation
						</SilkSheet.Title>
						<SilkSheet.Description
							className={stylex.props(visuallyHiddenStyles.root).className}
						>
							Silk Sheet side drawer comparison
						</SilkSheet.Description>
						<ExampleSidebar
							style={styles.comparisonSidebar}
							selectedItem={props.selectedItem}
							onSelect={props.onSelect}
						/>
					</SilkSheet.Content>
				</SilkSheet.View>
			</SilkSheet.Portal>
		</SilkSheet.Root>
	)
}

function ExampleSidebar(props: {
	style?: StyleXStyles
	selectedItem: string
	onSelect: (id: string) => void
}) {
	return (
		<Sidebar style={props.style} aria-label="Project navigation">
			<div {...stylex.props(styles.sidebarBrand)}>
				<div {...stylex.props(styles.brandMark)}>M</div>
				<div>
					<div {...stylex.props(styles.brandTitle)}>Maui Cloud</div>
					<div {...stylex.props(styles.brandSubtitle)}>Production</div>
				</div>
			</div>
			<SidebarSection label="Workspace">
				<SidebarItem
					active={props.selectedItem === "overview"}
					icon={Pin}
					onClick={() => props.onSelect("overview")}
				>
					Overview
				</SidebarItem>
				<SidebarItem
					active={props.selectedItem === "inbox"}
					icon={Envelope}
					onClick={() => props.onSelect("inbox")}
					trailing={<Badge>12</Badge>}
				>
					Inbox
				</SidebarItem>
				<SidebarItem
					active={props.selectedItem === "search"}
					icon={Search}
					onClick={() => props.onSelect("search")}
				>
					Search
				</SidebarItem>
			</SidebarSection>
			<SidebarSection label="Operations">
				<SidebarItem
					active={props.selectedItem === "deployments"}
					icon={Archive}
					onClick={() => props.onSelect("deployments")}
				>
					Deployments
				</SidebarItem>
				<SidebarItem
					active={props.selectedItem === "analytics"}
					icon={Star}
					onClick={() => props.onSelect("analytics")}
				>
					Analytics
				</SidebarItem>
			</SidebarSection>
		</Sidebar>
	)
}

const longList = [
	"Inbox",
	"Drafts",
	"Sent",
	"Archive",
	"Spam",
	"Trash",
	"Work",
	"Personal",
	"Newsletters",
	"Receipts",
	"Travel",
	"Later",
	"Waiting",
	"Flagged",
	"All mail",
]
