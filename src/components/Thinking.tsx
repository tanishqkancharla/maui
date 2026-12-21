import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { useEffect, useRef, useState } from "react"
import { colors, motion } from "../tokens/tokens.stylex"

const GRID_SIZE = 3
const CELL_COUNT = GRID_SIZE * GRID_SIZE
const TICK_MS = 220
const ALIVE_PROBABILITY = 0.45
const HISTORY_LENGTH = 4

type Cells = boolean[]

function randomCells(): Cells {
	return Array.from(
		{ length: CELL_COUNT },
		() => Math.random() < ALIVE_PROBABILITY,
	)
}

function cellsKey(cells: Cells) {
	return cells.map((alive) => (alive ? "1" : "0")).join("")
}

function countLiveNeighbors(cells: Cells, index: number) {
	const row = Math.floor(index / GRID_SIZE)
	const col = index % GRID_SIZE
	let count = 0

	for (let dRow = -1; dRow <= 1; dRow++) {
		for (let dCol = -1; dCol <= 1; dCol++) {
			if (dRow === 0 && dCol === 0) continue

			const neighborRow = row + dRow
			const neighborCol = col + dCol
			if (
				neighborRow < 0 ||
				neighborRow >= GRID_SIZE ||
				neighborCol < 0 ||
				neighborCol >= GRID_SIZE
			) {
				continue
			}

			if (cells[neighborRow * GRID_SIZE + neighborCol]) {
				count++
			}
		}
	}

	return count
}

// Standard Conway's Game of Life rules on a bounded (non-wrapping) grid.
function step(cells: Cells): Cells {
	return cells.map((alive, index) => {
		const neighbors = countLiveNeighbors(cells, index)
		return alive ? neighbors === 2 || neighbors === 3 : neighbors === 3
	})
}

export type ThinkingVariant = "primary" | "accent" | "muted"

export type ThinkingProps = {
	size?: string
	variant?: ThinkingVariant
	style?: StyleXStyles
	"aria-label"?: string
}

const styles = stylex.create({
	grid: {
		display: "inline-grid",
		gridTemplateColumns: "repeat(3, 1fr)",
		gridTemplateRows: "repeat(3, 1fr)",
		gap: "14%",
		verticalAlign: "-0.05em",
		flexShrink: 0,
	},
	customSize: (dimension: string) => ({
		width: dimension,
		height: dimension,
	}),
	dot: {
		borderRadius: "50%",
		backgroundColor: "currentColor",
		opacity: 0,
		transitionProperty: "opacity, background-color",
		transitionDuration: motion.fast,
		transitionTimingFunction: motion.easeOut,
	},
	dotAlive: {
		opacity: 1,
	},
})

const variantStyles = stylex.create({
	primary: {
		color: "currentColor",
	},
	accent: {
		color: colors.accent10,
	},
	muted: {
		color: colors.gray11,
	},
})

/**
 * A 3x3 dot grid, text-sized, that simulates Conway's Game of Life.
 * A small grid dies out or freezes quickly, so
 * whenever the simulation goes extinct or repeats a recent state, it reseeds
 * with a fresh random pattern to keep animating.
 */
export function Thinking({
	size = "1em",
	variant = "primary",
	style,
	"aria-label": ariaLabel = "Thinking",
}: ThinkingProps) {
	// A stable opening frame keeps the server and hydration markup identical.
	const [cells, setCells] = useState<Cells>([
		false,
		true,
		false,
		true,
		true,
		true,
		false,
		true,
		false,
	])
	const historyRef = useRef<string[]>([cellsKey(cells)])

	useEffect(() => {
		const interval = setInterval(() => {
			setCells((current) => {
				const next = step(current)
				const nextKey = cellsKey(next)
				const isStale =
					next.every((alive) => !alive) || historyRef.current.includes(nextKey)

				const resolved = isStale ? randomCells() : next
				historyRef.current = [...historyRef.current, cellsKey(resolved)].slice(
					-HISTORY_LENGTH,
				)

				return resolved
			})
		}, TICK_MS)

		return () => clearInterval(interval)
	}, [])

	return (
		<span
			role="status"
			aria-label={ariaLabel}
			{...stylex.props(
				styles.grid,
				variantStyles[variant],
				styles.customSize(size),
				style,
			)}
		>
			{cells.map((alive, index) => (
				<span
					key={index}
					aria-hidden="true"
					data-alive={alive ? "true" : undefined}
					{...stylex.props(styles.dot, alive && styles.dotAlive)}
				/>
			))}
		</span>
	)
}
