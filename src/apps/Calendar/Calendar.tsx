import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import {
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
	type RefObject,
} from "react"
import { mergeProps, useFocusWithin, useHover } from "react-aria"
import { Avatar } from "../../components/Avatar"
import { Button } from "../../components/Button"
import { Kbd } from "../../components/Code"
import { SearchField, TextField } from "../../components/Input"
import { Select, SelectItem } from "../../components/Select"
import { Tooltip } from "../../components/Tooltip"
import { FuzzyString } from "../../components/FuzzyString"
import {
	ArrowDown,
	ChevronLeft,
	ChevronRight,
	Eye,
	Plus,
	Sidebar,
} from "../../icons"
import { focusRingStyles, textStyles } from "../../styles/presets"
import {
	colors,
	fonts,
	fontSize,
	lineHeight,
	motion as motionTokens,
	radius,
	radiusStatic,
	shadows,
	space,
} from "../../tokens/tokens.stylex"
import { fuzzyMatch, fuzzyMatchScore } from "../../utils/fuzzyMatch"
import { randomId } from "../../utils/randomId"

export type EventColor = "accent" | "green" | "orange" | "pink"
export type ViewDays = 1 | 3 | 5 | 7

export type CalendarAccount = {
	id: string
	email: string
	calendars: CalendarSource[]
}

export type CalendarSource = {
	id: string
	name: string
	color: EventColor
}

export type CalendarEvent = {
	id: string
	calendarId: string
	title: string
	date: string
	startMinutes?: number
	endMinutes?: number
	allDay?: boolean
	kind?: "event" | "ooo"
}

const HOUR_HEIGHT = 52
const HOURS = 24
const GRID_HEIGHT = HOUR_HEIGHT * HOURS
const TZ_COL_WIDTH = 36
const GRID_TIME_ZONE = "America/Los_Angeles"
const DISPLAY_TIME_ZONES = ["America/Los_Angeles"] as const
const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"]
const VIEW_OPTIONS: { id: ViewDays; label: string }[] = [
	{ id: 1, label: "1 day" },
	{ id: 3, label: "3 days" },
	{ id: 5, label: "5 days" },
	{ id: 7, label: "7 days" },
]

const calendarAccounts: CalendarAccount[] = [
	{
		id: "personal",
		email: "tanishq@gmail.com",
		calendars: [
			{ id: "personal", name: "Personal", color: "accent" },
			{ id: "work", name: "Work", color: "pink" },
			{ id: "ooo", name: "Out of office", color: "orange" },
		],
	},
	{
		id: "family",
		email: "family@icloud.com",
		calendars: [{ id: "family", name: "Family", color: "orange" }],
	},
	{
		id: "partiful",
		email: "partiful.com",
		calendars: [{ id: "partiful", name: "Partiful", color: "green" }],
	},
]

const calendarById = new Map(
	calendarAccounts.flatMap((account) =>
		account.calendars.map((calendar) => [calendar.id, calendar] as const),
	),
)

const defaultEvents: CalendarEvent[] = [
	{
		id: "standup",
		calendarId: "work",
		title: "Standup",
		date: "2026-08-19",
		startMinutes: 9 * 60 + 30,
		endMinutes: 10 * 60,
	},
	{
		id: "deep-work",
		calendarId: "personal",
		title: "Deep work",
		date: "2026-08-19",
		startMinutes: 11 * 60,
		endMinutes: 12 * 60 + 30,
	},
	{
		id: "design-review",
		calendarId: "work",
		title: "Design review",
		date: "2026-08-19",
		startMinutes: 14 * 60,
		endMinutes: 15 * 60,
	},
	{
		id: "yoga",
		calendarId: "personal",
		title: "Yoga",
		date: "2026-08-20",
		startMinutes: 7 * 60 + 30,
		endMinutes: 8 * 60 + 30,
	},
	{
		id: "jonathan-sf",
		calendarId: "work",
		title: "Jonathan @ SF",
		date: "2026-08-25",
		allDay: true,
	},
	{
		id: "lunch-25",
		calendarId: "personal",
		title: "lunch",
		date: "2026-08-25",
		startMinutes: 12 * 60,
		endMinutes: 13 * 60,
	},
	{
		id: "design-sync",
		calendarId: "work",
		title: "Design sync",
		date: "2026-08-25",
		startMinutes: 13 * 60,
		endMinutes: 13 * 60 + 30,
	},
	{
		id: "midweek",
		calendarId: "work",
		title: "Midweek",
		date: "2026-08-26",
		startMinutes: 10 * 60,
		endMinutes: 11 * 60 + 30,
	},
	{
		id: "lunch-26",
		calendarId: "personal",
		title: "lunch",
		date: "2026-08-26",
		startMinutes: 12 * 60,
		endMinutes: 12 * 60 + 45,
	},
	{
		id: "garden-party",
		calendarId: "partiful",
		title: "Garden party",
		date: "2026-08-27",
		startMinutes: 17 * 60,
		endMinutes: 20 * 60,
	},
	{
		id: "friendsgiving",
		calendarId: "partiful",
		title: "Partiful picnic",
		date: "2026-08-28",
		startMinutes: 14 * 60,
		endMinutes: 16 * 60,
	},
	{
		id: "birthday",
		calendarId: "family",
		title: "Maya's birthday",
		date: "2026-08-29",
		allDay: true,
	},
	...["2026-08-25", "2026-08-26", "2026-08-27", "2026-08-28"].map((date) => ({
		id: `ooo-${date}`,
		calendarId: "ooo",
		title: "Out of office",
		date,
		kind: "ooo" as const,
		allDay: true,
	})),
]

type CalendarProps = {
	style?: StyleXStyles
}

export function Calendar({ style }: CalendarProps = {}) {
	const [events, setEvents] = useState(defaultEvents)
	const [selectedDate, setSelectedDate] = useState(() =>
		parseDateKey("2026-08-25"),
	)
	const [focusedMonth, setFocusedMonth] = useState(() =>
		parseDateKey("2026-08-01"),
	)
	const [viewDays, setViewDays] = useState<ViewDays>(5)
	const [selectedEventId, setSelectedEventId] = useState<string | null>(
		"design-sync",
	)
	const [hiddenCalendarIds, setHiddenCalendarIds] = useState<string[]>([])
	const [sidebarOpen, setSidebarOpen] = useState(true)
	const [searchQuery, setSearchQuery] = useState("")
	const [meetWith, setMeetWith] = useState("")
	const [now, setNow] = useState(() => new Date())
	const scrollRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const id = window.setInterval(() => setNow(new Date()), 15_000)
		return () => window.clearInterval(id)
	}, [])

	const todayKey = dateKeyFromZoned(now, GRID_TIME_ZONE)
	const nowMinutes = minutesFromZoned(now, GRID_TIME_ZONE)
	const timeZoneLabels = useMemo(
		() => DISPLAY_TIME_ZONES.map((zone) => timeZoneAbbreviation(now, zone)),
		[now],
	)

	const visibleDays = useMemo(
		() =>
			Array.from({ length: viewDays }, (_, index) =>
				addDays(selectedDate, index),
			),
		[selectedDate, viewDays],
	)
	const visibleKeys = useMemo(
		() => new Set(visibleDays.map(dateKey)),
		[visibleDays],
	)
	const hiddenSet = useMemo(
		() => new Set(hiddenCalendarIds),
		[hiddenCalendarIds],
	)

	const visibleEvents = useMemo(
		() =>
			events.filter(
				(event) =>
					visibleKeys.has(event.date) && !hiddenSet.has(event.calendarId),
			),
		[events, hiddenSet, visibleKeys],
	)

	const selectedEvent =
		events.find((event) => event.id === selectedEventId) ?? null

	const monthLabel = (() => {
		const firstVisibleDay = visibleDays[0]
		const lastVisibleDay = visibleDays[visibleDays.length - 1]
		if (firstVisibleDay === undefined || lastVisibleDay === undefined) {
			return ""
		}
		return formatMonthTitle(firstVisibleDay, lastVisibleDay)
	})()

	function goToDate(date: Date) {
		setSelectedDate(startOfDay(date))
		setFocusedMonth(startOfMonth(date))
	}

	function goToToday() {
		goToDate(parseDateKey(todayKey))
		scrollToTime(scrollRef.current, nowMinutes)
	}

	function shiftRange(direction: -1 | 1) {
		goToDate(addDays(selectedDate, direction * viewDays))
	}

	function toggleCalendar(id: string) {
		setHiddenCalendarIds((current) =>
			current.includes(id)
				? current.filter((item) => item !== id)
				: [...current, id],
		)
	}

	function selectEvent(id: string) {
		const event = events.find((item) => item.id === id)
		if (!event) return
		setSelectedEventId(id)
		goToDate(parseDateKey(event.date))
	}

	function createEvent(date: Date, startMinutes: number) {
		const id = `event-${randomId()}`
		const next: CalendarEvent = {
			id,
			calendarId: "personal",
			title: "New event",
			date: dateKey(date),
			startMinutes,
			endMinutes: Math.min(HOURS * 60, startMinutes + 30),
		}
		setEvents((current) => [...current, next])
		setSelectedEventId(id)
	}

	useCalendarHotkeys({
		today: goToToday,
		prev: () => shiftRange(-1),
		next: () => shiftRange(1),
		toggleSidebar: () => setSidebarOpen((open) => !open),
	})

	const didScroll = useRef(false)
	useEffect(() => {
		if (didScroll.current) return
		didScroll.current = true
		scrollToTime(scrollRef.current, nowMinutes)
	}, [nowMinutes])

	return (
		<div
			{...stylex.props(
				styles.shell,
				sidebarOpen ? styles.shellWithSidebar : styles.shellWithoutSidebar,
				style,
			)}
			aria-label="Calendar"
		>
			{sidebarOpen ? (
				<CalendarSidebar
					focusedMonth={focusedMonth}
					selectedDate={selectedDate}
					todayKey={todayKey}
					meetWith={meetWith}
					hiddenCalendarIds={hiddenSet}
					onMeetWithChange={setMeetWith}
					onToggleSidebar={() => setSidebarOpen(false)}
					onCreateEvent={() => createEvent(selectedDate, 9 * 60)}
					onMonthChange={setFocusedMonth}
					onSelectDate={goToDate}
					onToggleCalendar={toggleCalendar}
				/>
			) : null}

			<section {...stylex.props(styles.main)} aria-label="Schedule">
				<header {...stylex.props(styles.mainHeader)}>
					<div {...stylex.props(styles.mainHeaderStart)}>
						{sidebarOpen ? null : (
							<Tooltip content="Show sidebar">
								<Button
									variant="quiet"
									aria-label="Show sidebar"
									onClick={() => setSidebarOpen(true)}
								>
									<Sidebar size="sm" />
								</Button>
							</Tooltip>
						)}
						<h2 {...stylex.props(styles.monthTitle, textStyles.truncate)}>
							{monthLabel}
						</h2>
					</div>
					<div {...stylex.props(styles.mainHeaderEnd)}>
						<Avatar name="Tanishq Kancharla" size="lg" />
						<div {...stylex.props(styles.viewSelectWrap)}>
							<Select
								aria-label="Calendar view"
								selectedKey={String(viewDays)}
								onSelectionChange={(key) => {
									if (isViewDaysKey(key)) {
										setViewDays(Number(key) as ViewDays)
									}
								}}
							>
								{VIEW_OPTIONS.map((option) => (
									<SelectItem id={String(option.id)} key={option.id}>
										{option.label}
									</SelectItem>
								))}
							</Select>
						</div>
						<Button onClick={goToToday}>Today</Button>
						<Tooltip content="Previous">
							<Button
								variant="quiet"
								aria-label="Previous range"
								onClick={() => shiftRange(-1)}
							>
								<ChevronLeft size="sm" />
							</Button>
						</Tooltip>
						<Tooltip content="Next">
							<Button
								variant="quiet"
								aria-label="Next range"
								onClick={() => shiftRange(1)}
							>
								<ChevronRight size="sm" />
							</Button>
						</Tooltip>
					</div>
				</header>

				<WeekGrid
					days={visibleDays}
					events={visibleEvents}
					todayKey={todayKey}
					nowMinutes={nowMinutes}
					selectedEventId={selectedEventId}
					timeZoneLabels={timeZoneLabels}
					scrollRef={scrollRef}
					onSelectEvent={setSelectedEventId}
					onCreateEvent={createEvent}
				/>
			</section>

			<DetailsPanel
				events={events}
				selectedEvent={selectedEvent}
				searchQuery={searchQuery}
				hiddenCalendarIds={hiddenSet}
				onSearchChange={setSearchQuery}
				onSelectEvent={selectEvent}
			/>
		</div>
	)
}

function CalendarSidebar(props: {
	focusedMonth: Date
	selectedDate: Date
	todayKey: string
	meetWith: string
	hiddenCalendarIds: Set<string>
	onMeetWithChange: (value: string) => void
	onToggleSidebar: () => void
	onCreateEvent: () => void
	onMonthChange: (date: Date) => void
	onSelectDate: (date: Date) => void
	onToggleCalendar: (id: string) => void
}) {
	return (
		<aside {...stylex.props(styles.sidebar)} aria-label="Calendar navigation">
			<div {...stylex.props(styles.sidebarToolbar)}>
				<Tooltip content="Hide sidebar">
					<Button
						variant="quiet"
						aria-label="Hide sidebar"
						onClick={props.onToggleSidebar}
					>
						<Sidebar size="sm" />
					</Button>
				</Tooltip>
				<Tooltip content="New event">
					<Button
						variant="quiet"
						aria-label="New event"
						onClick={props.onCreateEvent}
					>
						<Plus size="sm" />
					</Button>
				</Tooltip>
			</div>

			<MiniCalendar
				month={props.focusedMonth}
				selectedDate={props.selectedDate}
				todayKey={props.todayKey}
				onMonthChange={props.onMonthChange}
				onSelectDate={props.onSelectDate}
			/>

			<TextField
				aria-label="Meet with"
				placeholder="Meet with..."
				value={props.meetWith}
				onChange={props.onMeetWithChange}
			/>

			<div {...stylex.props(styles.accountList)}>
				{calendarAccounts.map((account) => (
					<section key={account.id} {...stylex.props(styles.accountSection)}>
						<div {...stylex.props(styles.accountEmail)}>{account.email}</div>
						<ul {...stylex.props(styles.calendarSourceList)}>
							{account.calendars.map((calendar) => (
								<CalendarSourceRow
									key={calendar.id}
									calendar={calendar}
									visible={!props.hiddenCalendarIds.has(calendar.id)}
									onToggle={() => props.onToggleCalendar(calendar.id)}
								/>
							))}
						</ul>
					</section>
				))}
			</div>

			<div {...stylex.props(styles.sidebarFooter)}>
				<Button variant="quiet">
					<Plus size="sm" />
					Add calendar account
				</Button>
				<Button variant="quiet">
					<Plus size="sm" />
					Add Notion database
				</Button>
			</div>
		</aside>
	)
}

function MiniCalendar(props: {
	month: Date
	selectedDate: Date
	todayKey: string
	onMonthChange: (date: Date) => void
	onSelectDate: (date: Date) => void
}) {
	const cells = useMemo(() => monthCells(props.month), [props.month])
	const selectedKey = dateKey(props.selectedDate)
	const heading = props.month.toLocaleDateString("en-US", {
		month: "long",
		year: "numeric",
	})

	return (
		<div {...stylex.props(styles.miniCalendar)} aria-label={heading}>
			<div {...stylex.props(styles.miniCalendarHeader)}>
				<div {...stylex.props(styles.miniCalendarNav)}>
					<Button
						variant="quiet"
						aria-label={`Previous month, ${heading}`}
						onClick={() => props.onMonthChange(addMonths(props.month, -1))}
					>
						<ChevronLeft size="sm" />
					</Button>
					<Button
						variant="quiet"
						aria-label={`Next month, ${heading}`}
						onClick={() => props.onMonthChange(addMonths(props.month, 1))}
					>
						<ChevronRight size="sm" />
					</Button>
				</div>
			</div>
			<div {...stylex.props(styles.miniWeekdayRow)}>
				{WEEKDAY_LABELS.map((label, index) => (
					<span key={`${label}-${index}`} {...stylex.props(styles.miniWeekday)}>
						{label}
					</span>
				))}
			</div>
			<div {...stylex.props(styles.miniGrid)}>
				{cells.map((cell) => (
					<MiniDayButton
						key={dateKey(cell.date) + String(cell.outside)}
						date={cell.date}
						outside={cell.outside}
						selected={dateKey(cell.date) === selectedKey}
						today={dateKey(cell.date) === props.todayKey}
						onSelect={props.onSelectDate}
					/>
				))}
			</div>
		</div>
	)
}

function MiniDayButton(props: {
	date: Date
	outside: boolean
	selected: boolean
	today: boolean
	onSelect: (date: Date) => void
}) {
	const { hoverProps, isHovered } = useHover({})
	return (
		<button
			type="button"
			{...hoverProps}
			{...stylex.props(
				focusRingStyles.focusVisible,
				styles.miniDay,
				props.outside && styles.miniDayOutside,
				props.selected && !props.today && styles.miniDaySelected,
				props.today && styles.miniDayToday,
				isHovered && styles.miniDayHovered,
			)}
			aria-current={props.today ? "date" : undefined}
			aria-pressed={props.selected}
			aria-label={props.date.toLocaleDateString("en-US", {
				weekday: "long",
				month: "long",
				day: "numeric",
			})}
			onClick={() => props.onSelect(props.date)}
		>
			{props.date.getDate()}
		</button>
	)
}

function CalendarSourceRow(props: {
	calendar: CalendarSource
	visible: boolean
	onToggle: () => void
}) {
	const { hoverProps, isHovered } = useHover({})
	const [isFocusWithin, setFocusWithin] = useState(false)
	const { focusWithinProps } = useFocusWithin({
		onFocusWithinChange: setFocusWithin,
	})
	return (
		<li>
			<div
				{...mergeProps(hoverProps, focusWithinProps)}
				{...stylex.props(
					styles.sourceRow,
					!props.visible && styles.sourceRowHidden,
				)}
			>
				<span
					{...stylex.props(
						styles.swatch,
						swatchColorStyles[props.calendar.color],
					)}
					aria-hidden="true"
				/>
				<span {...stylex.props(styles.sourceName, textStyles.truncate)}>
					{props.calendar.name}
				</span>
				<Button
					variant="quiet"
					style={
						props.visible && !isHovered && !isFocusWithin
							? styles.sourceToggleButton
							: styles.sourceToggleButtonVisible
					}
					aria-label={
						props.visible
							? `Hide ${props.calendar.name}`
							: `Show ${props.calendar.name}`
					}
					aria-pressed={props.visible}
					onClick={props.onToggle}
				>
					<Eye size="sm" />
				</Button>
			</div>
		</li>
	)
}

function WeekGrid(props: {
	days: Date[]
	events: CalendarEvent[]
	todayKey: string
	nowMinutes: number
	selectedEventId: string | null
	timeZoneLabels: string[]
	scrollRef: RefObject<HTMLDivElement | null>
	onSelectEvent: (id: string) => void
	onCreateEvent: (date: Date, startMinutes: number) => void
}) {
	const allDayEvents = props.events.filter(
		(event) => event.allDay && event.kind !== "ooo",
	)
	const timedEvents = props.events.filter(
		(event) => !event.allDay && event.kind !== "ooo",
	)
	const timeZoneColumns = DISPLAY_TIME_ZONES.map((zone, zoneIndex) => ({
		zone,
		offset: hourOffsetFromPrimary(props.days[0] ?? new Date(), zone),
		showPeriod: zoneIndex === 0,
	}))

	const columns = `repeat(${props.days.length}, minmax(0, 1fr))`
	const gutterWidth = `${DISPLAY_TIME_ZONES.length * TZ_COL_WIDTH}px`
	const gridTemplate = `${gutterWidth} ${columns}`
	const tzGridTemplate = `repeat(${DISPLAY_TIME_ZONES.length}, ${TZ_COL_WIDTH}px)`

	return (
		<div {...stylex.props(styles.weekShell)}>
			<div
				{...stylex.props(styles.weekHeader, styles.gridColumns(gridTemplate))}
			>
				<div
					{...stylex.props(
						styles.tzHeaderRow,
						styles.gridColumns(tzGridTemplate),
					)}
				>
					{props.timeZoneLabels.map((label) => (
						<span key={label} {...stylex.props(styles.tzHeader)}>
							{label}
						</span>
					))}
				</div>
				{props.days.map((day) => (
					<DayHeaderCell
						key={dateKey(day)}
						day={day}
						isToday={dateKey(day) === props.todayKey}
					/>
				))}
			</div>

			<div
				{...stylex.props(styles.allDayRow, styles.gridColumns(gridTemplate))}
			>
				<div {...stylex.props(styles.allDayLabel)}>All-day</div>
				{props.days.map((day) => (
					<AllDayCell
						key={dateKey(day)}
						events={allDayEvents.filter((event) => event.date === dateKey(day))}
						selectedEventId={props.selectedEventId}
						onSelectEvent={props.onSelectEvent}
					/>
				))}
			</div>

			<div ref={props.scrollRef} {...stylex.props(styles.weekScroll)}>
				<div
					{...stylex.props(styles.weekBody, styles.gridColumns(gridTemplate))}
				>
					<div
						{...stylex.props(
							styles.tzGutter,
							styles.gridColumns(tzGridTemplate),
						)}
					>
						{timeZoneColumns.map(({ zone, offset, showPeriod }) => (
							<TimezoneColumn
								key={zone}
								offset={offset}
								showPeriod={showPeriod}
							/>
						))}
					</div>

					{props.days.map((day) => (
						<DayColumn
							key={dateKey(day)}
							day={day}
							isToday={dateKey(day) === props.todayKey}
							events={timedEvents.filter(
								(event) => event.date === dateKey(day),
							)}
							selectedEventId={props.selectedEventId}
							nowMinutes={props.nowMinutes}
							onSelectEvent={props.onSelectEvent}
							onCreateEvent={props.onCreateEvent}
						/>
					))}
				</div>
			</div>
		</div>
	)
}

function DayHeaderCell(props: { day: Date; isToday: boolean }) {
	const labelProps = stylex.props(
		styles.dayHeaderLabel,
		props.isToday && styles.dayHeaderLabelToday,
	)

	return (
		<div
			{...stylex.props(
				styles.dayHeader,
				props.isToday && styles.dayHeaderToday,
			)}
		>
			<span {...labelProps}>{weekdayShort(props.day)}</span>
			<span {...labelProps}>{props.day.getDate()}</span>
		</div>
	)
}

function AllDayCell(props: {
	events: CalendarEvent[]
	selectedEventId: string | null
	onSelectEvent: (id: string) => void
}) {
	return (
		<div {...stylex.props(styles.allDayCell)}>
			{props.events.map((event) => (
				<EventChip
					key={event.id}
					event={event}
					selected={event.id === props.selectedEventId}
					onSelect={() => props.onSelectEvent(event.id)}
				/>
			))}
		</div>
	)
}

function TimezoneColumn(props: { offset: number; showPeriod: boolean }) {
	return (
		<div {...stylex.props(styles.tzColumn)}>
			{Array.from({ length: HOURS }, (_, hour) => (
				<div key={hour} {...stylex.props(textStyles.mono, styles.tzHour)}>
					{formatHourLabel((hour + props.offset + 48) % 24, props.showPeriod)}
				</div>
			))}
		</div>
	)
}

function DayColumn(props: {
	day: Date
	isToday: boolean
	events: CalendarEvent[]
	selectedEventId: string | null
	nowMinutes: number
	onSelectEvent: (id: string) => void
	onCreateEvent: (date: Date, startMinutes: number) => void
}) {
	return (
		<div
			{...stylex.props(
				styles.dayColumn,
				props.isToday && styles.dayColumnToday,
			)}
			onClick={(event) => {
				const rect = event.currentTarget.getBoundingClientRect()
				const y = event.clientY - rect.top
				const startMinutes = clamp(
					Math.round(((y / HOUR_HEIGHT) * 60) / 15) * 15,
					0,
					HOURS * 60 - 30,
				)
				props.onCreateEvent(props.day, startMinutes)
			}}
		>
			{props.events.map((event) => (
				<TimedEventBlock
					key={event.id}
					event={event}
					selected={event.id === props.selectedEventId}
					onSelect={() => props.onSelectEvent(event.id)}
				/>
			))}

			<div
				{...stylex.props(
					styles.nowLine,
					styles.nowLineTop(`${(props.nowMinutes / 60) * HOUR_HEIGHT}px`),
				)}
				aria-hidden="true"
			>
				{props.isToday ? <span {...stylex.props(styles.nowDot)} /> : null}
			</div>
		</div>
	)
}

function EventChip(props: {
	event: CalendarEvent
	selected: boolean
	onSelect: () => void
}) {
	const calendar = calendarById.get(props.event.calendarId)
	const color = calendar?.color ?? "accent"

	return (
		<button
			type="button"
			{...stylex.props(
				focusRingStyles.focusVisible,
				styles.chip,
				props.selected ? styles.chipExpanded : styles.chipCollapsed,
				eventColorStyles[color],
				props.selected && eventSelectedColorStyles[color],
			)}
			aria-pressed={props.selected}
			onClick={(event) => {
				event.stopPropagation()
				props.onSelect()
			}}
		>
			{props.event.title}
		</button>
	)
}

function TimedEventBlock(props: {
	event: CalendarEvent
	selected: boolean
	onSelect: () => void
}) {
	const calendar = calendarById.get(props.event.calendarId)
	const color = calendar?.color ?? "accent"
	const start = props.event.startMinutes ?? 0
	const end = props.event.endMinutes ?? start + 30

	return (
		<button
			type="button"
			{...stylex.props(
				focusRingStyles.focusVisible,
				styles.timedEvent,
				eventColorStyles[color],
				props.selected && eventSelectedColorStyles[color],
				styles.timedEventBounds(
					`${(start / 60) * HOUR_HEIGHT}px`,
					`${Math.max(((end - start) / 60) * HOUR_HEIGHT, 18)}px`,
				),
			)}
			aria-pressed={props.selected}
			onClick={(event) => {
				event.stopPropagation()
				props.onSelect()
			}}
		>
			<span {...stylex.props(styles.timedEventTitle)}>
				{props.event.title}
			</span>
			<span
				{...stylex.props(
					styles.timedEventTime,
					props.selected && styles.timedEventTimeSelected,
				)}
			>
				{formatTimeRange(start, end)}
			</span>
		</button>
	)
}

function DetailsPanel(props: {
	events: CalendarEvent[]
	selectedEvent: CalendarEvent | null
	searchQuery: string
	hiddenCalendarIds: Set<string>
	onSearchChange: (value: string) => void
	onSelectEvent: (id: string) => void
}) {
	const matches = useMemo(() => {
		const query = props.searchQuery.trim()
		if (!query) return []
		return props.events
			.filter(
				(event) =>
					event.kind !== "ooo" &&
					!props.hiddenCalendarIds.has(event.calendarId),
			)
			.map((event) => ({
				event,
				score: fuzzyMatchScore(query, event.title),
				match: fuzzyMatch(query, event.title),
			}))
			.filter((item) => item.match)
			.sort((a, b) => b.score - a.score)
			.slice(0, 8)
	}, [props.events, props.searchQuery])

	const selected = props.selectedEvent
	const calendar = selected ? calendarById.get(selected.calendarId) : undefined

	return (
		<aside {...stylex.props(styles.details)} aria-label="Event details">
			<SearchField
				aria-label="Search events"
				placeholder="Search events"
				value={props.searchQuery}
				onChange={props.onSearchChange}
			/>

			{matches.length > 0 ? (
				<ul {...stylex.props(styles.searchList)}>
					{matches.map((item) => (
						<SearchMatchRow
							key={item.event.id}
							title={
								item.match ? (
									<FuzzyString match={item.match} />
								) : (
									item.event.title
								)
							}
							meta={formatEventSummary(item.event)}
							onSelect={() => props.onSelectEvent(item.event.id)}
						/>
					))}
				</ul>
			) : null}

			{selected && selected.kind !== "ooo" ? (
				<div {...stylex.props(styles.selectedEvent)}>
					<div {...stylex.props(styles.selectedTitle)}>{selected.title}</div>
					<div {...stylex.props(styles.selectedTime)}>
						{selected.allDay
							? "All day"
							: formatTimeRange(
									selected.startMinutes ?? 0,
									selected.endMinutes ?? 0,
								)}
					</div>
					{selected.allDay ? null : (
						<div {...stylex.props(styles.selectedDuration)}>
							{formatDuration(
								selected.startMinutes ?? 0,
								selected.endMinutes ?? 0,
							)}
						</div>
					)}
					{calendar ? (
						<div {...stylex.props(styles.selectedCalendar)}>
							<span
								{...stylex.props(
									styles.swatch,
									swatchColorStyles[calendar.color],
								)}
							/>
							{calendar.name}
						</div>
					) : null}
					<Button>
						Add meeting note
						<ArrowDown size="sm" />
					</Button>
				</div>
			) : (
				<p {...stylex.props(styles.emptyDetails)}>
					Select an event to see details, or click the grid to create one.
				</p>
			)}

			<section
				{...stylex.props(styles.shortcuts)}
				aria-label="Useful shortcuts"
			>
				<div {...stylex.props(styles.shortcutsTitle)}>Useful shortcuts</div>
				<ShortcutRow action="Command menu" keys={["⌘", "K"]} />
				<ShortcutRow action="Go to today" keys={["T"]} />
				<ShortcutRow action="Previous / next" keys={["←", "→"]} />
				<ShortcutRow action="Toggle sidebar" keys={["`"]} />
			</section>
		</aside>
	)
}

function SearchMatchRow(props: {
	title: ReactNode
	meta: string
	onSelect: () => void
}) {
	const { hoverProps, isHovered } = useHover({})
	return (
		<li>
			<button
				type="button"
				{...hoverProps}
				{...stylex.props(
					focusRingStyles.focusVisible,
					styles.searchItem,
					isHovered && styles.searchItemHovered,
				)}
				onClick={props.onSelect}
			>
				<span {...stylex.props(styles.searchItemTitle)}>{props.title}</span>
				<span {...stylex.props(styles.searchItemMeta)}>{props.meta}</span>
			</button>
		</li>
	)
}

function ShortcutRow(props: { action: string; keys: string[] }) {
	return (
		<div {...stylex.props(styles.shortcutRow)}>
			<span>{props.action}</span>
			<span {...stylex.props(styles.shortcutKeys)}>
				{props.keys.map((key) => (
					<Kbd key={key}>{key}</Kbd>
				))}
			</span>
		</div>
	)
}

function useCalendarHotkeys(handlers: {
	today: () => void
	prev: () => void
	next: () => void
	toggleSidebar: () => void
}) {
	const handlersRef = useRef(handlers)
	handlersRef.current = handlers

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			const target = event.target as HTMLElement | null
			if (
				target &&
				(target.tagName === "INPUT" ||
					target.tagName === "TEXTAREA" ||
					target.tagName === "SELECT" ||
					target.isContentEditable)
			) {
				return
			}
			if (event.metaKey || event.ctrlKey || event.altKey) return

			if (event.key === "t" || event.key === "T") {
				event.preventDefault()
				handlersRef.current.today()
			} else if (event.key === "ArrowLeft") {
				event.preventDefault()
				handlersRef.current.prev()
			} else if (event.key === "ArrowRight") {
				event.preventDefault()
				handlersRef.current.next()
			} else if (event.key === "`") {
				event.preventDefault()
				handlersRef.current.toggleSidebar()
			}
		}

		document.addEventListener("keydown", onKeyDown)
		return () => document.removeEventListener("keydown", onKeyDown)
	}, [])
}

function scrollToTime(node: HTMLDivElement | null, minutes: number) {
	if (!node) return
	node.scrollTop = Math.max(0, (minutes / 60) * HOUR_HEIGHT - HOUR_HEIGHT * 2)
}

function isViewDaysKey(value: unknown): value is "1" | "3" | "5" | "7" {
	return value === "1" || value === "3" || value === "5" || value === "7"
}

function startOfDay(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function startOfMonth(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addDays(date: Date, amount: number) {
	const next = startOfDay(date)
	next.setDate(next.getDate() + amount)
	return next
}

function addMonths(date: Date, amount: number) {
	return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

function dateKey(date: Date) {
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, "0")
	const day = String(date.getDate()).padStart(2, "0")
	return `${year}-${month}-${day}`
}

function parseDateKey(key: string) {
	const parts = key.split("-")
	const year = Number(parts[0])
	const month = Number(parts[1])
	const day = Number(parts[2])
	return new Date(year, month - 1, day)
}

function weekdayShort(date: Date) {
	return date.toLocaleDateString("en-US", { weekday: "short" })
}

function formatMonthTitle(start: Date, end: Date) {
	const startMonth = start.toLocaleDateString("en-US", { month: "long" })
	const endMonth = end.toLocaleDateString("en-US", { month: "long" })
	if (start.getFullYear() !== end.getFullYear()) {
		return `${startMonth} ${start.getFullYear()} – ${endMonth} ${end.getFullYear()}`
	}
	if (startMonth !== endMonth) {
		return `${startMonth} – ${endMonth} ${end.getFullYear()}`
	}
	return `${startMonth} ${start.getFullYear()}`
}

function monthCells(month: Date) {
	const first = startOfMonth(month)
	const startOffset = first.getDay()
	const start = addDays(first, -startOffset)
	return Array.from({ length: 42 }, (_, index) => {
		const date = addDays(start, index)
		return {
			date,
			outside: date.getMonth() !== month.getMonth(),
		}
	})
}

function getZonedParts(date: Date, timeZone: string) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		hourCycle: "h23",
		timeZoneName: "short",
	}).formatToParts(date)
	const read = (type: Intl.DateTimeFormatPartTypes) =>
		parts.find((part) => part.type === type)?.value ?? ""
	const hour = Number(read("hour"))
	return {
		year: Number(read("year")),
		month: Number(read("month")),
		day: Number(read("day")),
		hour: hour === 24 ? 0 : hour,
		minute: Number(read("minute")),
		timeZoneName: read("timeZoneName"),
	}
}

function dateKeyFromZoned(date: Date, timeZone: string) {
	const parts = getZonedParts(date, timeZone)
	return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`
}

function minutesFromZoned(date: Date, timeZone: string) {
	const parts = getZonedParts(date, timeZone)
	return parts.hour * 60 + parts.minute
}

function timeZoneAbbreviation(date: Date, timeZone: string) {
	return getZonedParts(date, timeZone).timeZoneName || timeZone
}

function zonedTimeToDate(
	year: number,
	month: number,
	day: number,
	hour: number,
	timeZone: string,
) {
	const wanted = Date.UTC(year, month - 1, day, hour, 0, 0)
	const guess = new Date(wanted)
	const parts = getZonedParts(guess, timeZone)
	const asUtc = Date.UTC(
		parts.year,
		parts.month - 1,
		parts.day,
		parts.hour,
		0,
		0,
	)
	return new Date(guess.getTime() + (wanted - asUtc))
}

function hourOffsetFromPrimary(day: Date, timeZone: string) {
	const instant = zonedTimeToDate(
		day.getFullYear(),
		day.getMonth() + 1,
		day.getDate(),
		12,
		GRID_TIME_ZONE,
	)
	return (
		getZonedParts(instant, timeZone).hour -
		getZonedParts(instant, GRID_TIME_ZONE).hour
	)
}

function formatHourLabel(hour: number, withPeriod: boolean) {
	const h = hour % 12 === 0 ? 12 : hour % 12
	if (!withPeriod) return String(h)
	return `${h}${hour >= 12 ? "PM" : "AM"}`
}

function formatClock(minutes: number, withPeriod: boolean) {
	const hour = Math.floor(minutes / 60)
	const minute = minutes % 60
	const h = hour % 12 === 0 ? 12 : hour % 12
	const time =
		minute === 0 ? String(h) : `${h}:${String(minute).padStart(2, "0")}`
	if (!withPeriod) return time
	return `${time} ${hour >= 12 ? "PM" : "AM"}`
}

function formatTimeRange(startMinutes: number, endMinutes: number) {
	const startPeriod = startMinutes >= 12 * 60 ? "PM" : "AM"
	const endPeriod = endMinutes >= 12 * 60 ? "PM" : "AM"
	return `${formatClock(startMinutes, startPeriod !== endPeriod)} – ${formatClock(endMinutes, true)}`
}

function formatDuration(startMinutes: number, endMinutes: number) {
	const minutes = Math.max(0, endMinutes - startMinutes)
	if (minutes < 60) return `${minutes} min`
	const hours = Math.floor(minutes / 60)
	const rest = minutes % 60
	if (rest === 0) return hours === 1 ? "1 hr" : `${hours} hr`
	return `${hours} hr ${rest} min`
}

function formatEventSummary(event: CalendarEvent) {
	const date = parseDateKey(event.date).toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
	})
	if (event.allDay) return `${date} · All day`
	return `${date} · ${formatTimeRange(event.startMinutes ?? 0, event.endMinutes ?? 0)}`
}

function clamp(value: number, min: number, max: number) {
	return Math.min(max, Math.max(min, value))
}

const swatchColorStyles = stylex.create({
	accent: { backgroundColor: colors.accent11 },
	green: { backgroundColor: colors.green11 },
	orange: { backgroundColor: colors.orange11 },
	pink: { backgroundColor: colors.pink11 },
})

const eventColorStyles = stylex.create({
	accent: { backgroundColor: colors.accent3, color: colors.accent11 },
	green: { backgroundColor: colors.green3, color: colors.green11 },
	orange: { backgroundColor: colors.orange3, color: colors.orange11 },
	pink: { backgroundColor: colors.pink3, color: colors.pink11 },
})

const eventSelectedColorStyles = stylex.create({
	accent: { backgroundColor: colors.accent9, color: colors.textOnAccent },
	green: { backgroundColor: colors.green9, color: colors.textOnAccent },
	orange: { backgroundColor: colors.orange9, color: colors.textOnAccent },
	pink: { backgroundColor: colors.pink9, color: colors.textOnAccent },
})

const styles = stylex.create({
	swatch: {
		borderRadius: radius.sm,
		width: 10,
		height: 10,
		flexShrink: 0,
	},
	shell: {
		borderRadius: radius.lg,
		boxShadow: shadows.subtle,
		display: "grid",
		width: "100%",
		minWidth: 0,
		minHeight: 640,
		height: "min(720px, calc(100vh - 220px))",
		overflow: "hidden",
		backgroundColor: colors.bgApp,
	},
	shellWithSidebar: {
		gridTemplateColumns: "196px minmax(0, 1fr) minmax(200px, 220px)",
	},
	shellWithoutSidebar: {
		gridTemplateColumns: "minmax(0, 1fr) minmax(200px, 220px)",
	},
	sidebar: {
		display: "flex",
		flexDirection: "column",
		gap: space.s6,
		paddingTop: space.s4,
		paddingRight: space.s4,
		paddingBottom: space.s4,
		paddingLeft: space.s4,
		backgroundColor: colors.bgPanel,
		boxShadow: shadows.subtle,
		minWidth: 0,
		minHeight: 0,
		overflow: "auto",
		position: "relative",
		zIndex: 1,
	},
	sidebarToolbar: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	sidebarFooter: {
		display: "flex",
		flexDirection: "column",
		alignItems: "flex-start",
		gap: space.s1,
		marginTop: "auto",
	},
	miniCalendar: {
		display: "flex",
		flexDirection: "column",
		gap: space.s3,
	},
	miniCalendarHeader: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "flex-end",
	},
	miniCalendarNav: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
	},
	miniWeekdayRow: {
		display: "grid",
		gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
	},
	miniWeekday: {
		fontFamily: fonts.sans,
		fontSize: fontSize["2xs"],
		lineHeight: lineHeight["2xs"],
		fontWeight: 500,
		color: colors.textLowContrast,
		display: "grid",
		alignItems: "center",
		justifyItems: "center",
		height: 20,
	},
	miniGrid: {
		display: "grid",
		gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
		gap: 2,
	},
	miniDay: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		fontWeight: 400,
		color: colors.textHighContrast,
		borderRadius: radiusStatic.circle,
		transitionProperty: {
			default: "color",
			"@media (prefers-reduced-motion: reduce)": "none",
		},
		transitionDuration: motionTokens.fast,
		transitionTimingFunction: motionTokens.easeOut,
		display: "grid",
		alignItems: "center",
		justifyItems: "center",
		width: 24,
		height: 24,
		paddingTop: 0,
		paddingRight: 0,
		paddingBottom: 0,
		paddingLeft: 0,
		marginInlineStart: "auto",
		marginInlineEnd: "auto",
		lineHeight: 1,
		textBox: "trim-both cap alphabetic",
		borderWidth: 0,
		backgroundColor: "transparent",
		cursor: "default",
	},
	miniDayHovered: {
		backgroundImage: colors.hoverLayer,
	},
	miniDayOutside: {
		color: colors.gray8,
	},
	miniDaySelected: {
		backgroundColor: colors.grayA4,
	},
	miniDayToday: {
		fontWeight: 600,
		color: colors.textOnAccent,
		backgroundColor: colors.accent9,
	},
	accountList: {
		display: "flex",
		flexDirection: "column",
		gap: space.s6,
	},
	accountSection: {
		display: "flex",
		flexDirection: "column",
		gap: space.s2,
	},
	accountEmail: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 500,
		color: colors.textLowContrast,
		paddingInlineStart: space.s2,
		paddingInlineEnd: space.s2,
	},
	calendarSourceList: {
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
	},
	sourceRow: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: space.s3,
		borderRadius: radius.sm,
		paddingBlockStart: space.s1,
		paddingBlockEnd: space.s1,
		paddingInlineStart: space.s2,
		paddingInlineEnd: space.s2,
	},
	sourceRowHidden: {
		opacity: 0.45,
	},
	sourceToggleButton: {
		opacity: 0,
	},
	sourceToggleButtonVisible: {
		opacity: 1,
	},
	sourceName: {
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 400,
		color: colors.textHighContrast,
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: 0,
		minWidth: 0,
	},
	main: {
		display: "flex",
		flexDirection: "column",
		minWidth: 0,
		minHeight: 0,
		backgroundColor: colors.bgApp,
	},
	mainHeader: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: space.s6,
		paddingBlockStart: space.s6,
		paddingBlockEnd: space.s6,
		paddingInlineStart: space.s8,
		paddingInlineEnd: space.s8,
		minWidth: 0,
	},
	mainHeaderStart: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: space.s3,
		minWidth: 0,
	},
	mainHeaderEnd: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: space.s3,
		flexShrink: 0,
	},
	monthTitle: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xl,
		lineHeight: lineHeight.xl,
		fontWeight: 700,
		color: colors.textHighContrast,
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
	},
	viewSelectWrap: {
		width: 108,
	},
	weekShell: {
		display: "flex",
		flexDirection: "column",
		minHeight: 0,
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: "auto",
	},
	weekHeader: {
		display: "grid",
		alignItems: "end",
		borderBottomWidth: 1,
		borderBottomStyle: "solid",
		borderBottomColor: colors.border,
	},
	tzHeaderRow: {
		display: "grid",
		paddingBottom: space.s2,
	},
	tzHeader: {
		fontFamily: fonts.sans,
		fontSize: fontSize["2xs"],
		lineHeight: lineHeight["2xs"],
		fontWeight: 500,
		color: colors.textLowContrast,
		display: "grid",
		alignItems: "center",
		justifyItems: "center",
	},
	dayHeader: {
		display: "flex",
		flexDirection: "column",
		alignItems: "center",
		paddingBlockStart: space.s3,
		paddingBlockEnd: space.s3,
	},
	dayHeaderToday: {
		color: colors.accent11,
	},
	dayHeaderLabel: {
		fontFamily: fonts.sans,
		fontSize: fontSize["2xs"],
		lineHeight: lineHeight["2xs"],
		fontWeight: 400,
		color: colors.textLowContrast,
	},
	dayHeaderLabelToday: {
		color: colors.textAccent,
	},
	allDayRow: {
		display: "grid",
		alignItems: "start",
		position: "relative",
		zIndex: 2,
		flexShrink: 0,
		overflow: "visible",
		borderBottomWidth: 1,
		borderBottomStyle: "solid",
		borderBottomColor: colors.border,
		minHeight: 36,
	},
	allDayLabel: {
		fontFamily: fonts.sans,
		fontSize: fontSize["2xs"],
		lineHeight: lineHeight["2xs"],
		fontWeight: 500,
		color: colors.textLowContrast,
		paddingBlockStart: space.s2,
		paddingBlockEnd: space.s2,
		paddingInlineStart: space.s3,
		paddingInlineEnd: space.s3,
	},
	allDayCell: {
		display: "flex",
		flexDirection: "column",
		gap: space.s1,
		paddingTop: space.s2,
		paddingRight: space.s2,
		paddingBottom: space.s2,
		paddingLeft: space.s2,
		minWidth: 0,
		overflow: "visible",
		position: "relative",
	},
	weekScroll: {
		minHeight: 0,
		flexGrow: 1,
		flexShrink: 1,
		flexBasis: "auto",
		overflow: "auto",
	},
	weekBody: {
		display: "grid",
		position: "relative",
		height: GRID_HEIGHT,
	},
	gridColumns: (gridTemplateColumns: string) => ({
		gridTemplateColumns,
	}),
	tzGutter: {
		display: "grid",
		height: GRID_HEIGHT,
		backgroundImage: `repeating-linear-gradient(to bottom, ${colors.border} 0 1px, transparent 1px ${HOUR_HEIGHT}px)`,
	},
	tzColumn: {
		display: "flex",
		flexDirection: "column",
	},
	tzHour: {
		fontSize: fontSize["2xs"],
		lineHeight: lineHeight["2xs"],
		fontWeight: 400,
		color: colors.textLowContrast,
		height: HOUR_HEIGHT,
		display: "flex",
		alignItems: "flex-start",
		justifyContent: "center",
		paddingTop: 2,
	},
	dayColumn: {
		position: "relative",
		height: GRID_HEIGHT,
		backgroundImage: `repeating-linear-gradient(to bottom, ${colors.border} 0 1px, transparent 1px ${HOUR_HEIGHT}px)`,
		cursor: "default",
	},
	dayColumnToday: {
		backgroundColor: colors.accentA2,
	},
	nowLine: {
		position: "absolute",
		left: 0,
		right: 0,
		height: 2,
		backgroundColor: colors.accent9,
		pointerEvents: "none",
		zIndex: 3,
	},
	nowLineTop: (top: string) => ({
		top,
	}),
	nowDot: {
		borderRadius: radiusStatic.circle,
		position: "absolute",
		left: -5,
		top: -4,
		width: 10,
		height: 10,
		backgroundColor: colors.accent9,
	},
	chip: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 500,
		color: colors.textHighContrast,
		borderRadius: radius.sm,
		paddingBlockStart: space.s1,
		paddingBlockEnd: space.s1,
		paddingInlineStart: space.s3,
		paddingInlineEnd: space.s3,
		position: "relative",
		zIndex: 1,
		width: "100%",
		maxWidth: "100%",
		overflowWrap: "break-word",
		wordBreak: "normal",
		borderWidth: 0,
		textAlign: "left",
		cursor: "default",
	},
	chipCollapsed: {
		display: "-webkit-box",
		overflow: "hidden",
		WebkitBoxOrient: "vertical",
		WebkitLineClamp: 3,
	},
	chipExpanded: {
		display: "block",
		overflow: "visible",
		zIndex: 6,
	},
	timedEvent: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 500,
		color: colors.textHighContrast,
		borderRadius: radius.sm,
		paddingBlockStart: space.s1,
		paddingBlockEnd: space.s1,
		paddingInlineStart: space.s3,
		paddingInlineEnd: space.s3,
		position: "absolute",
		left: 4,
		right: 4,
		zIndex: 2,
		display: "flex",
		flexDirection: "column",
		alignItems: "flex-start",
		overflow: "hidden",
		borderWidth: 0,
		textAlign: "left",
		cursor: "default",
	},
	timedEventBounds: (top: string, height: string) => ({
		top,
		height,
	}),
	timedEventTitle: {
		overflowWrap: "anywhere",
		whiteSpace: "normal",
		width: "100%",
	},
	timedEventTime: {
		fontFamily: fonts.sans,
		fontSize: fontSize["2xs"],
		lineHeight: lineHeight["2xs"],
		fontWeight: 400,
		color: colors.textLowContrast,
	},
	timedEventTimeSelected: {
		color: "inherit",
	},
	details: {
		display: "flex",
		flexDirection: "column",
		gap: space.s8,
		paddingTop: space.s8,
		paddingRight: space.s8,
		paddingBottom: space.s8,
		paddingLeft: space.s8,
		backgroundColor: colors.bgPanel,
		boxShadow: shadows.subtle,
		minWidth: 0,
		minHeight: 0,
		overflow: "auto",
		position: "relative",
		zIndex: 1,
	},
	searchList: {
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
	searchItem: {
		display: "flex",
		flexDirection: "column",
		alignItems: "flex-start",
		borderRadius: radius.sm,
		paddingBlockStart: space.s2,
		paddingBlockEnd: space.s2,
		paddingInlineStart: space.s3,
		paddingInlineEnd: space.s3,
		width: "100%",
		borderWidth: 0,
		backgroundColor: "transparent",
		textAlign: "left",
		cursor: "default",
	},
	searchItemHovered: {
		backgroundImage: colors.hoverLayer,
	},
	searchItemTitle: {
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 500,
		color: colors.textHighContrast,
	},
	searchItemMeta: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 400,
		color: colors.textLowContrast,
	},
	selectedEvent: {
		display: "flex",
		flexDirection: "column",
		alignItems: "flex-start",
		gap: space.s3,
	},
	selectedTitle: {
		fontFamily: fonts.sans,
		fontSize: fontSize.lg,
		lineHeight: lineHeight.lg,
		fontWeight: 600,
		color: colors.textHighContrast,
	},
	selectedTime: {
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 400,
		color: colors.textHighContrast,
	},
	selectedDuration: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 400,
		color: colors.textLowContrast,
	},
	selectedCalendar: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: space.s3,
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 400,
		color: colors.textLowContrast,
	},
	emptyDetails: {
		fontFamily: fonts.sans,
		fontSize: fontSize.sm,
		lineHeight: lineHeight.sm,
		fontWeight: 400,
		color: colors.textLowContrast,
		marginTop: 0,
		marginRight: 0,
		marginBottom: 0,
		marginLeft: 0,
	},
	shortcuts: {
		display: "flex",
		flexDirection: "column",
		gap: space.s2,
		marginTop: "auto",
	},
	shortcutsTitle: {
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 500,
		color: colors.textLowContrast,
		marginBottom: space.s2,
	},
	shortcutRow: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: space.s4,
		fontFamily: fonts.sans,
		fontSize: fontSize.xs,
		lineHeight: lineHeight.xs,
		fontWeight: 400,
		color: colors.textLowContrast,
	},
	shortcutKeys: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: space.s1,
	},
})
