// Provider + theme & scale
export { MauiProvider } from "./MauiProvider"
export {
	useTheme,
	useScale,
	themeStorageKey,
	scaleStorageKey,
	scaleMediaQuery,
	isScalePreference,
	type ThemePreference,
	type ResolvedTheme,
	type ScalePreference,
	type ResolvedScale,
	type ThemeContextValue,
} from "./theme/ThemeContext"
export { themeFoucScript, getThemeFoucScript } from "./theme/themeFoucScript"
export { DARK_THEME } from "./theme/dataTheme"
export { LARGE_SCALE } from "./theme/dataScale"

// StyleX static presets & non-StyleX metadata helpers
export {
	focusRingStyles,
	visuallyHiddenStyles,
	textStyles,
	elevationStyles,
	layoutStyles,
} from "./styles/presets"
export {
	colorNames,
	paletteNames,
	scaleSteps,
	type ColorName,
	type PaletteName,
	type ColorScaleStep,
} from "./styles/colorNames"
export {
	dragSpring,
	motionDuration,
	motionEasing,
	motionTransition,
	type MotionEase,
	type MotionSpeed,
} from "./styles/motion"
export {
	textSizes,
	proseSpacing,
	proseStep,
	type TextSize,
	type TextWeight,
	type TextColor,
	type ProseSize,
	type ProseSpacing,
} from "./styles/typographyScale"

// Components
export { Avatar, avatarStyles, type AvatarSize } from "./components/Avatar"
export { Badge, badgeStyles } from "./components/Badge"
export {
	Banner,
	bannerStyles,
	type BannerProps,
	type BannerTone,
	type BannerLayout,
} from "./components/Banner"
export { LogoIcon, type LogoIconProps } from "./components/LogoIcon"
export {
	Button,
	buttonStyles,
	useButton,
	type ButtonCssColor,
	type ButtonProps,
	type ButtonSize,
	type ButtonVariant,
	type ButtonVariantColor,
} from "./components/Button"
export {
	TabBar,
	tabBarStyles,
	type TabBarItem,
	type TabBarProps,
} from "./components/TabBar"
export { Checkbox, checkboxStyles } from "./components/Checkbox"
export { Switch, switchStyles } from "./components/Switch"
export { Slider, sliderStyles } from "./components/Slider"
export { RadioOptionGroup, RadioOption, radioStyles } from "./components/Radio"
export {
	TextField,
	SearchField,
	NumberField,
	QuietTextField,
	textFieldStyles,
	searchFieldStyles,
	numberFieldStyles,
	quietTextFieldStyles,
	type TextFieldProps,
	type TextFieldSize,
	type SearchFieldProps,
} from "./components/Input"
export {
	Select,
	SelectItem,
	selectStyles,
	type SelectProps,
	type SelectItemProps,
} from "./components/Select"
export {
	Dialog,
	DialogActions,
	DialogBody,
	DialogTitle,
	dialogStyles,
	type DialogActionsProps,
	type DialogBodyProps,
	type DialogProps,
	type DialogSize,
	type DialogTitleProps,
} from "./components/Dialog"
export { Tooltip, tooltipStyles } from "./components/Tooltip"
export { Overlay } from "./components/Overlay"
export {
	Drawer,
	drawerStyles,
	type DrawerProps,
	type DrawerSide,
} from "./components/Drawer"
export {
	Table,
	TableHeader,
	TableHead,
	TableBody,
	TableFooter,
	TableRow,
	TableCell,
	TableCaption,
	tableStyles,
	type TableAlign,
	type TableProps,
	type TableHeaderProps,
	type TableHeadProps,
	type TableBodyProps,
	type TableFooterProps,
	type TableRowProps,
	type TableCellProps,
} from "./components/Table"
export {
	Prose,
	useProseSize,
	proseStyles,
	proseMaxWidth,
	type ProseProps,
} from "./components/Prose"
export {
	ActivityIndicator,
	type ActivityIndicatorProps,
	type ActivityIndicatorVariant,
} from "./components/ActivityIndicator"
export {
	Thinking,
	type ThinkingProps,
	type ThinkingVariant,
} from "./components/Thinking"
export {
	Crossfade,
	type CrossfadeProps,
	type CrossfadeDirection,
} from "./components/Crossfade"
export {
	LoadingScreen,
	type LoadingScreenProps,
} from "./components/LoadingScreen"
export { Icons, type IconProps, type IconSize } from "./components/Icons"
export * from "./icons/root"
export {
	ListBox,
	ListBoxItem,
	listBoxStyles,
	type ListBoxProps,
	type ListBoxItemProps,
} from "./components/ListBox"
export { Pressable } from "react-aria-components"
export {
	MenuTrigger,
	Menu,
	MenuItem,
	menuStyles,
	type MenuTriggerProps,
	type MenuProps,
	type MenuItemProps,
} from "./components/Menu"
export { FuzzyString } from "./components/FuzzyString"
export {
	Flex,
	Gap,
	Spacer,
	Divider,
	type Space,
	type BorderColor,
	type AlignItems,
	type JustifyContent,
	type FlexShadow,
	type FlexRadius,
	type FlexBorder,
	type FlexAlignItems,
	type FlexJustifyContent,
	type FlexBackground,
} from "./components/Utils"
export { Text, type TextProps } from "./components/Text"
export {
	H1,
	H2,
	H3,
	H4,
	P,
	Label,
	labelStyles,
	Blockquote,
	Ul,
	Ol,
	Li,
	Link,
} from "./components/Typography"
export { CodeBlock, codeBlockStyles } from "./components/CodeBlock"
export {
	Code,
	codeStyles,
	Kbd,
	kbdStyles,
	type CodeProps,
	type KbdProps,
	type KbdVariant,
} from "./components/Code"
export {
	MermaidDiagram,
	type MermaidDiagramProps,
} from "./components/MermaidDiagram"
export {
	CollectionPopover,
	collectionPopoverStyles,
	type CollectionPopoverProps,
} from "./components/CollectionPopover"
export { navigationItem, navigationItemStyles } from "./components/navigationItem"
