import * as stylex from "@stylexjs/stylex"
import type React from "react"
import { Suspense, useEffect, useState } from "react"
import { useHover } from "react-aria"
import {
	Link as WouterLink,
	Redirect,
	Route,
	Router,
	Switch as WouterSwitch,
	useLocation,
	useRoute,
} from "wouter"
import { Button } from "../components/Button"
import { Drawer } from "../components/Drawer"
import { FuzzyString } from "../components/FuzzyString"
import { SearchField } from "../components/Input"
import { Select, SelectItem } from "../components/Select"
import { H3, Label } from "../components/Typography"
import { drawerDialogMarker } from "../components/markers.stylex"
import { navigationItemStyles } from "../components/navigationItem"
import { Menu } from "../icons"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	radiusStatic,
	space,
} from "../tokens/tokens.stylex"
import {
	isScalePreference,
	type ThemePreference,
	useScale,
	useTheme,
} from "../theme/ThemeContext"
import { fuzzyMatch } from "../utils/fuzzyMatch"
import { galleryCompactMedia } from "./galleryCompact"
import { ReadmePage } from "./ReadmePage"
import { ActivityIndicatorPage } from "./ActivityIndicatorPage"
import { AvatarPage } from "./AvatarPage"
import { BadgePage } from "./BadgePage"
import { BannerPage } from "./BannerPage"
import { BackgroundColorTokenPage } from "./BackgroundColorTokenPage"
import { BordersTokenPage } from "./BordersTokenPage"
import { ButtonsPage } from "./ButtonsPage"
import { CalendarPage } from "./CalendarPage"
import { CodePage } from "./CodePage"
import { CrossfadePage } from "./CrossfadePage"
// import { CrossfadeStudioPage } from "./CrossfadeStudioPage"
import { ColorTokenPage } from "./ColorTokenPage"
import { CornerRadiusTokenPage } from "./CornerRadiusTokenPage"
import { DialogPage } from "./DialogPage"
import { EmailClientPage } from "./EmailClientPage"
import { FocusRingTokenPage } from "./FocusRingTokenPage"
import { FormControlsPage } from "./FormControlsPage"
import { FuzzyStringPage } from "./FuzzyStringPage"
import { InboxPage } from "./InboxPage"
import {
	AiChatPage,
	AssistantMessagePage,
	DrawerPage,
	EditorPage,
	IconsPage,
	JsxEditorPage,
} from "./GalleryDeferredPages"
import { LayoutTokenPage } from "./LayoutTokenPage"
import { LayoutUtilitiesPage } from "./LayoutUtilitiesPage"
import { LoadingScreenPage } from "./LoadingScreenPage"
import { ListBoxPage } from "./ListBoxPage"
import { ThinkingPage } from "./ThinkingPage"
import { MenuPage } from "./MenuPage"
import { MermaidDiagramPage } from "./MermaidDiagramPage"
import { MessageListPage } from "./MessageListPage"
import { MotionTokenPage } from "./MotionTokenPage"
import { ProsePage } from "./ProsePage"
import { ShadowTokenPage } from "./ShadowTokenPage"
import { SidebarPage } from "./SidebarPage"
import { SizingTokenPage } from "./SizingTokenPage"
import { SelectPage } from "./SelectPage"
import { SpacingTokenPage } from "./SpacingTokenPage"
import { TextPage } from "./TextPage"
import { TextTokenPage } from "./TextTokenPage"
import { TablePage } from "./TablePage"
import { TabBarPage } from "./TabBarPage"
import { TooltipPage } from "./TooltipPage"

const COMPACT = "@media (max-width: 768px)"

const styles = stylex.create({
	mauiShell: {
		display: "grid",
		gridTemplateColumns: "180px minmax(0, 1fr)",
		alignItems: "start",
		height: "100%",
		minHeight: 0,
	},
	compactShell: {
		display: "flex",
		flexDirection: "column",
		height: "100%",
		minHeight: 0,
	},
	compactHeader: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: space.s2,
		flexShrink: 0,
		minHeight: 36,
		paddingInline: space.s2,
		paddingBlock: space.s1,
	},
	content: {
		paddingInline: { default: space.s16, [COMPACT]: space.s4 },
		height: "100%",
		minHeight: 0,
		overflowY: "auto",
		flexGrow: 1,
	},
	nav: {
		display: "flex",
		flexDirection: "column",
		gap: space.s8,
		paddingTop: 4,
		paddingRight: 4,
		paddingBottom: 4,
		paddingLeft: 4,
		height: {
			default: "100%",
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: "auto",
		},
		minHeight: {
			default: 0,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: "100%",
		},
		width: {
			default: null,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: "100%",
		},
		minWidth: {
			default: null,
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: 0,
		},
		overflowY: {
			default: "auto",
			[stylex.when.ancestor(":where(*)", drawerDialogMarker)]: "visible",
		},
	},
	navLarge: {
		paddingTop: 12,
		paddingRight: 12,
		paddingBottom: 12,
		paddingLeft: 12,
	},
	navBrand: {
		display: "flex",
		flexDirection: "column",
		gap: space.s12,
		paddingTop: space.s6,
		paddingInline: space.s4,
	},
	navMark: {
		width: 10,
		height: 10,
		borderRadius: radiusStatic.pill,
		backgroundColor: colors.accent9,
	},
	navList: {
		display: "flex",
		flexDirection: "column",
		gap: space.s0,
		listStyleType: "none",
		paddingTop: 0,
		paddingRight: 0,
		paddingBottom: 0,
		paddingLeft: 0,
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
	},
	navEmpty: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 400,
		color: colors.textLowContrast,
		paddingInline: space.s4,
		paddingBlock: space.s6,
	},
	navGroup: {
		display: "flex",
		flexDirection: "column",
		gap: space.s2,
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
	},
	navGroupLabel: {
		marginTop: space.s8,
		marginBottom: space.s2,
		paddingInline: space.s4,
	},
	navControl: {
		display: "flex",
		flexDirection: "column",
		gap: space.s6,
	},
	navSelectLabel: {
		paddingInline: space.s4,
	},
	navDivider: {
		height: 1,
		marginInline: space.s4,
		backgroundColor: colors.border,
	},
	navChildren: {
		display: "flex",
		flexDirection: "column",
		listStyleType: "none",
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
		paddingTop: 0,
		paddingRight: 0,
		paddingBottom: 0,
		paddingLeft: 0,
		gap: 1,
	},
	navLink: {
		display: "block",
		textDecoration: "none",
	},
})

export function Maui() {
	return (
		<Router>
			<MauiContent />
		</Router>
	)
}

type NavItem = {
	label: string
	path: string
	page: React.ComponentType
}

type NavGroup = {
	label: string
	children: NavItem[]
}

type NavEntry = NavItem | NavGroup

function isNavGroup(entry: NavEntry): entry is NavGroup {
	return "children" in entry
}

function navItems(entries: NavEntry[]): NavItem[] {
	return entries.flatMap((entry) =>
		isNavGroup(entry) ? entry.children : [entry],
	)
}

const navigation: NavEntry[] = [
	{ label: "README", path: "/readme", page: ReadmePage },
	{ label: "Editor", path: "/editor", page: JsxEditorPage },
	{
		label: "Tokens",
		children: [
			{ label: "Color", path: "/tokens/color", page: ColorTokenPage },
			{ label: "Text", path: "/tokens/text", page: TextTokenPage },
			{
				label: "Background color",
				path: "/tokens/background-color",
				page: BackgroundColorTokenPage,
			},
			{
				label: "Corner radius",
				path: "/tokens/corner-radius",
				page: CornerRadiusTokenPage,
			},
			{ label: "Borders", path: "/tokens/borders", page: BordersTokenPage },
			{ label: "Spacing", path: "/tokens/spacing", page: SpacingTokenPage },
			{ label: "Sizing", path: "/tokens/sizing", page: SizingTokenPage },
			{ label: "Shadows", path: "/tokens/shadows", page: ShadowTokenPage },
			{ label: "Motion", path: "/tokens/motion", page: MotionTokenPage },
			{
				label: "Focus ring",
				path: "/tokens/focus-ring",
				page: FocusRingTokenPage,
			},
			{ label: "Layout", path: "/tokens/layout", page: LayoutTokenPage },
		],
	},
	{
		label: "Components",
		children: [
			{ label: "Avatar", path: "/components/avatar", page: AvatarPage },
			{ label: "Badge", path: "/components/badge", page: BadgePage },
			{ label: "Banner", path: "/components/banner", page: BannerPage },
			{ label: "Buttons", path: "/components/buttons", page: ButtonsPage },
			{ label: "Dialog", path: "/components/dialog", page: DialogPage },
			{ label: "Tab bar", path: "/components/tab-bar", page: TabBarPage },
			{ label: "Drawer", path: "/components/drawer", page: DrawerPage },
			{
				label: "Prose",
				path: "/components/prose",
				page: ProsePage,
			},
			{ label: "Editor", path: "/components/editor", page: EditorPage },
			{ label: "Thinking", path: "/components/thinking", page: ThinkingPage },
			{
				label: "Activity indicator",
				path: "/components/activity-indicator",
				page: ActivityIndicatorPage,
			},
			{
				label: "Crossfade",
				path: "/components/crossfade",
				page: CrossfadePage,
			},
			// Dialkit studio — uncomment with CrossfadeStudioPage import to revive.
			// {
			// 	label: "Crossfade studio",
			// 	path: "/studio/crossfade",
			// 	page: CrossfadeStudioPage,
			// },
			{
				label: "Loading screen",
				path: "/components/loading-screen",
				page: LoadingScreenPage,
			},
			{ label: "Text", path: "/components/text", page: TextPage },
			{
				label: "Form controls",
				path: "/components/form-controls",
				page: FormControlsPage,
			},
			{ label: "Select", path: "/components/select", page: SelectPage },
			{
				label: "List box",
				path: "/components/list-box",
				page: ListBoxPage,
			},
			{ label: "Table", path: "/components/table", page: TablePage },
			{ label: "Menu", path: "/components/menu", page: MenuPage },
			{ label: "Tooltip", path: "/components/tooltip", page: TooltipPage },
			{
				label: "Layout utilities",
				path: "/components/layout-utilities",
				page: LayoutUtilitiesPage,
			},
			{
				label: "FuzzyString",
				path: "/components/fuzzy-string",
				page: FuzzyStringPage,
			},
			{
				label: "Mermaid diagram",
				path: "/components/mermaid-diagram",
				page: MermaidDiagramPage,
			},
			{ label: "Icons", path: "/components/icons", page: IconsPage },
			{
				label: "Code",
				path: "/components/code",
				page: CodePage,
			},
		],
	},
	{
		label: "Patterns",
		children: [
			{ label: "Inbox", path: "/patterns/inbox", page: InboxPage },
			{
				label: "Message list",
				path: "/patterns/message-list",
				page: MessageListPage,
			},
			{
				label: "Assistant message",
				path: "/patterns/assistant-message",
				page: AssistantMessagePage,
			},
			{ label: "Sidebar", path: "/patterns/sidebar", page: SidebarPage },
		],
	},
	{
		label: "Apps",
		children: [
			{
				label: "Email client",
				path: "/apps/email-client",
				page: EmailClientPage,
			},
			{ label: "AI chat", path: "/apps/ai-chat", page: AiChatPage },
			{
				label: "Calendar",
				path: "/apps/calendar",
				page: CalendarPage,
			},
		],
	},
]

const defaultPath = "/readme"

function useGalleryCompact() {
	const [compact, setCompact] = useState(() =>
		typeof window === "undefined"
			? false
			: window.matchMedia(galleryCompactMedia).matches,
	)

	useEffect(() => {
		const media = window.matchMedia(galleryCompactMedia)
		const onChange = () => setCompact(media.matches)
		media.addEventListener("change", onChange)
		return () => media.removeEventListener("change", onChange)
	}, [])

	return compact
}

function MauiContent() {
	const isCompact = useGalleryCompact()
	const [navOpen, setNavOpen] = useState(false)
	const [location] = useLocation()

	useEffect(() => {
		setNavOpen(false)
	}, [location])

	useEffect(() => {
		if (!isCompact) {
			setNavOpen(false)
		}
	}, [isCompact])

	return (
		<div
			{...stylex.props(isCompact ? styles.compactShell : styles.mauiShell)}
		>
			{isCompact ? (
				<header {...stylex.props(styles.compactHeader)}>
					<Button
						variant="quiet"
						aria-label="Open navigation"
						onPress={() => setNavOpen(true)}
					>
						<Menu size="sm" />
					</Button>
					<H3>Maui</H3>
				</header>
			) : (
				<MauiNavigation />
			)}

			{isCompact ? (
				<Drawer
					isOpen={navOpen}
					onOpenChange={setNavOpen}
					side="start"
					aria-label="Navigation"
				>
					<MauiNavigation />
				</Drawer>
			) : null}

			<div {...stylex.props(styles.content)}>
				<Suspense fallback={null}>
					<WouterSwitch>
						{navItems(navigation).map((item) => (
							<Route key={item.path} path={item.path}>
								<item.page />
							</Route>
						))}

						<Route path="/about">
							<Redirect to="/readme" />
						</Route>
						<Route path="/patterns/calendar">
							<Redirect to="/apps/calendar" />
						</Route>
						<Route path="/components/code-block">
							<Redirect to="/components/code" />
						</Route>
						<Route path="/patterns/editor">
							<Redirect to="/components/editor" />
						</Route>
						<Route path="/patterns/loader">
							<Redirect to="/components/thinking" />
						</Route>
						<Route path="/temp/syntax">
							<Redirect to="/editor" />
						</Route>

						<Route>
							<Redirect to={defaultPath} />
						</Route>
					</WouterSwitch>
				</Suspense>
			</div>
		</div>
	)
}

function isThemePreference(value: unknown): value is ThemePreference {
	return value === "system" || value === "light" || value === "dark"
}

function MauiNavigation() {
	const [query, setQuery] = useState("")
	const { preference, setPreference } = useTheme()
	const {
		preference: scale,
		resolvedScale,
		setPreference: setScale,
	} = useScale()
	const normalizedQuery = query.trim()
	const matches = (label: string) =>
		fuzzyMatch(normalizedQuery, label) !== undefined
	const filteredNavigation = normalizedQuery
		? navigation.flatMap<NavEntry>((entry) => {
				if (!isNavGroup(entry)) {
					return matches(entry.label) ? [entry] : []
				}

				const children = matches(entry.label)
					? entry.children
					: entry.children.filter((item) => matches(item.label))
				return children.length > 0 ? [{ ...entry, children }] : []
			})
		: navigation

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (
				event.key !== "/" ||
				event.defaultPrevented ||
				event.metaKey ||
				event.ctrlKey ||
				event.altKey
			) {
				return
			}

			if (
				event.target instanceof HTMLElement &&
				(event.target.isContentEditable ||
					event.target.closest("input, textarea, select"))
			) {
				return
			}

			const search = document.getElementById("gallery-navigation-search")
			if (search instanceof HTMLInputElement) {
				event.preventDefault()
				search.focus()
			}
		}

		window.addEventListener("keydown", onKeyDown)
		return () => window.removeEventListener("keydown", onKeyDown)
	}, [])

	return (
		<nav
			{...stylex.props(styles.nav, resolvedScale === "large" && styles.navLarge)}
			aria-label="Maui sections"
		>
			<div {...stylex.props(styles.navBrand)}>
				<span {...stylex.props(styles.navMark)} aria-hidden="true" />
				<H3>Maui</H3>
			</div>
			<div {...stylex.props(styles.navControl)}>
				<Select
					label="Theme"
					labelStyle={styles.navSelectLabel}
					aria-label="Theme"
					selectedKey={preference}
					onSelectionChange={(key) => {
						if (isThemePreference(key)) {
							setPreference(key)
						}
					}}
				>
					<SelectItem id="system">System</SelectItem>
					<SelectItem id="light">Light</SelectItem>
					<SelectItem id="dark">Dark</SelectItem>
				</Select>
				<Select
					label="Scale"
					labelStyle={styles.navSelectLabel}
					aria-label="Scale"
					selectedKey={scale}
					onSelectionChange={(key) => {
						if (isScalePreference(key)) setScale(key)
					}}
				>
					<SelectItem id="system">System</SelectItem>
					<SelectItem id="medium">Medium</SelectItem>
					<SelectItem id="large">Large</SelectItem>
				</Select>
				<SearchField
					id="gallery-navigation-search"
					aria-label="Search pages"
					aria-keyshortcuts="/"
					placeholder="Search pages"
					keyboardHint="/"
					value={query}
					onChange={setQuery}
				/>
				<div {...stylex.props(styles.navDivider)} aria-hidden="true" />
			</div>
			<ul {...stylex.props(styles.navList)}>
				{filteredNavigation.map((entry) =>
					isNavGroup(entry) ? (
						<li {...stylex.props(styles.navGroup)} key={entry.label}>
							<Label style={styles.navGroupLabel}>
								<HighlightedLabel label={entry.label} query={normalizedQuery} />
							</Label>
							<ul {...stylex.props(styles.navChildren)}>
								{entry.children.map((item) => (
									<NavLink
										key={item.path}
										item={item}
										query={normalizedQuery}
									/>
								))}
							</ul>
						</li>
					) : (
						<NavLink key={entry.path} item={entry} query={normalizedQuery} />
					),
				)}
				{filteredNavigation.length === 0 ? (
					<li {...stylex.props(styles.navEmpty)} aria-live="polite">
						No pages found.
					</li>
				) : null}
			</ul>
		</nav>
	)
}

function HighlightedLabel(props: { label: string; query: string }) {
	const match = props.query ? fuzzyMatch(props.query, props.label) : undefined
	return match ? <FuzzyString match={match} /> : props.label
}

function NavLink(props: { item: NavItem; query: string }) {
	const [selected] = useRoute(props.item.path)
	const { hoverProps, isHovered } = useHover({})

	return (
		<li>
			<WouterLink
				{...hoverProps}
				{...stylex.props(
					navigationItemStyles.item,
					selected && navigationItemStyles.active,
					isHovered && navigationItemStyles.hovered,
					selected && isHovered && navigationItemStyles.activeHovered,
					styles.navLink,
				)}
				href={props.item.path}
				aria-current={selected ? "page" : undefined}
			>
				<HighlightedLabel label={props.item.label} query={props.query} />
			</WouterLink>
		</li>
	)
}
