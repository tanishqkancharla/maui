import * as React from "react"
import { flushSync } from "react-dom"
import * as k from "./anatomy/iso-kit"
// @ts-expect-error ESM kit module from wheresryan22/anatomy
import * as G from "./anatomy/lathe.mjs"
import { Dots, IsoFigure, Line, Solid } from "./anatomy/react/draw"
import "./anatomy/iso.css"

const W = 460
const H = 320
const AZIMUTH = 45
const ELEVATION = 27
const DEG = Math.PI / 180
const FADE: [number, number] = [0.08, 0.48]

const PAD: k.Plan = { x: -58, y: -58, w: 116, d: 116, r: 12 }

// Fit rocket cleanly in the center of a wider drafting sheet so callout boxes breathe on both sides
const P = k.fitProjection(
  [
    ...k.boxCorners(PAD, -10, 6),
    [-36, -36, 258],
    [36, 36, 258],
  ],
  W,
  H,
  { pad: 24, azimuth: AZIMUTH, elevation: ELEVATION },
)

const ROCKET = G.frameOf([0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0])

function finSolid(angleDeg: number, rIn: number, rOut: number, halfThick: number, z0: number, z1: number) {
  const a = angleDeg * DEG
  const ca = Math.cos(a)
  const sa = Math.sin(a)
  const nx = -sa * halfThick
  const ny = ca * halfThick
  const ring: k.Plane[] = [
    [rIn * ca - nx, rIn * sa - ny],
    [rOut * ca - nx * 0.5, rOut * sa - ny * 0.5],
    [rOut * ca + nx * 0.5, rOut * sa + ny * 0.5],
    [rIn * ca + nx, rIn * sa + ny],
  ]
  return k.extrude(ring, z0, z1 - z0, P, { bevel: 0.45 })
}

function buildMainBell() {
  const zExit = 15
  const height = 22
  const rThroat = 6.2
  const rExit = 14.5
  const F = G.frameOf([0, 0, zExit], [0, 0, 1], [1, 0, 0], [0, 1, 0])
  const steps = 8
  const profile: Array<[number, number, number?]> = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const s = height * t
    const r = rThroat + (rExit - rThroat) * Math.pow(1 - t, 1.45)
    profile.push([s, r, i > 0 && i < steps ? 1 : 0])
  }
  return {
    paths: G.solidOf(profile, F, P, { smooth: { rows: 4 } }) as k.SolidPaths,
    band: G.arcOf(F, height * 0.34, rThroat + (rExit - rThroat) * Math.pow(0.66, 1.45) + 0.15, P) as string,
  }
}

function buildFairing() {
  const z0 = 186
  const len = 58
  const rBase = 21.5
  const profile: Array<[number, number, number?]> = [
    [z0, rBase, 0],
    [z0 + 10, rBase, 0],
  ]
  const curveSteps = 12
  for (let i = 1; i <= curveSteps; i++) {
    const t = i / curveSteps
    const s = z0 + 10 + (len - 10) * t
    const r = rBase * Math.cos((t * Math.PI) / 2) * (1 - 0.1 * t) + (1 - t) * 0.3
    profile.push([s, i === curveSteps ? 1.6 : Math.max(1.6, r), i < curveSteps ? 1 : 0])
  }
  profile.push([z0 + len + 2.5, 0.2, 0])
  return {
    paths: G.solidOf(profile, ROCKET, P, { smooth: { rows: 6 } }) as k.SolidPaths,
    shoulderArc: G.arcOf(ROCKET, z0 + 10, rBase + 0.15, P) as string,
    splitSeam: k.pathOf(
      Array.from({ length: 14 }, (_, i) => {
        const t = i / 13
        const s = z0 + len * t
        const rad =
          s <= z0 + 10
            ? rBase + 0.15
            : Math.max(1.6, rBase * Math.cos((((s - (z0 + 10)) / (len - 10)) * Math.PI) / 2) * (1 - 0.1 * ((s - (z0 + 10)) / (len - 10))) + 0.15)
        return k.iso(G.pointOf(ROCKET, s, rad, 45 * DEG), P)
      }),
    ),
  }
}

// Deterministic pseudo-random generator for organic unreadable drafting scribbles
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Generates individual cursive micro-handwriting words across [x0, x0 + maxW]
function makeScribbleWords(
  x0: number,
  y0: number,
  maxW: number,
  seed: number,
): { words: string[]; endX: number } {
  const rand = mulberry32(seed)
  let x = x0
  const words: string[] = []
  while (x < x0 + maxW - 4) {
    const wordLen = Math.min(x0 + maxW - x, 7 + rand() * 8)
    if (wordLen < 4.5) break
    let cx = x
    let cy = y0 + (rand() - 0.5) * 1.1
    let d = `M ${cx.toFixed(1)} ${cy.toFixed(1)}`
    const strokes = Math.max(3, Math.round(wordLen / 2.2))
    for (let i = 0; i < strokes; i++) {
      const step = wordLen / strokes
      const nx = cx + step
      // Mix tight middle loops with occasional taller ascenders or small descenders
      const tall = rand() < 0.2 ? -2.9 : rand() < 0.14 ? 2.1 : (rand() - 0.5) * 2.6
      const ctrlX = cx + step * (0.35 + rand() * 0.35)
      const ctrlY = y0 + tall
      const endY = y0 + (rand() - 0.5) * 1.4
      d += ` Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${nx.toFixed(1)} ${endY.toFixed(1)}`
      cx = nx
      cy = endY
    }
    words.push(d)
    x = cx + 2.4 + rand() * 2.6
  }
  return { words, endX: x }
}

type ScribbleLineSpec = {
  /** Kept intact while the tail end of the line is erased scribble by scribble */
  prefixWords: string[]
  /** Varying tail words (last ~55% of the line), erased backwards one word at a time */
  suffixVariants: [string[], string[], string[]]
}

function makeEditableScribbleLine(
  x0: number,
  y0: number,
  maxW: number,
  seed: number,
): ScribbleLineSpec {
  const prefixW = maxW * 0.4
  const prefix = makeScribbleWords(x0, y0, prefixW, seed)
  const tailX = Math.max(x0 + 8, prefix.endX)
  const suffixVariants = [0, 1, 2].map((v) => {
    const tailW = Math.max(18, x0 + maxW - tailX - (v === 1 ? 3 : v === 2 ? 1.5 : 0))
    return makeScribbleWords(tailX, y0, tailW, seed + (v + 1) * 733).words
  }) as [string[], string[], string[]]
  return { prefixWords: prefix.words, suffixVariants }
}

type CalloutSpec = {
  id: string
  anchor: k.Flat
  elbow: k.Flat
  leader: string
  box: { x: number; y: number; w: number; h: number }
  lines: ScribbleLineSpec[]
  hasGlyph?: boolean
}

const GEO = (() => {
  const feet = k.corners(k.insetPlan(PAD, 10)).map(([x, y]) =>
    k.slabOf({ x: x - 6, y: y - 6, w: 12, d: 12, r: 2.5 }, -10, 4, P, 6),
  )
  const deck = k.slabOf(PAD, -6, 12, P, 10, 1.2)
  const deckGroove = k.planOutline(k.insetPlan(PAD, 6), 6, P, 8)
  const deckBolts = k.corners(k.insetPlan(PAD, 11)).map(([x, y]) => k.iso([x, y, 6], P))

  const padRing = G.ringBand(6, 12, 23, 33, ROCKET, P, { bevel: 0.5 }) as k.SolidPaths
  const padTrench = G.disc(6, 7.5, 23, ROCKET, P) as k.SolidPaths
  const padBolts = G.dotsOf(ROCKET, 12, 28, 8, P, { all: true }) as k.Flat[]

  const clamps = [-135, -45, 135, 45]
    .map((deg) => {
      const a = deg * DEG
      const cx = Math.cos(a) * 32
      const cy = Math.sin(a) * 32
      return {
        depth: k.depthOf([cx, cy, 12], P),
        block: k.slabOf({ x: cx - 4.5, y: cy - 4.5, w: 9, d: 9, r: 1.5 }, 6, 11, P, 4, 0.35),
      }
    })
    .sort((a, b) => a.depth - b.depth)

  const mainBell = buildMainBell()
  const engineSkirt = G.solidOf(
    [
      [35, 20.5, 0],
      [37, 22, 0],
      [50, 22, 0],
      [52, 22.8, 0],
    ],
    ROCKET,
    P,
    { bevel: 0.4 },
  ) as k.SolidPaths
  const engineBolts = G.dotsOf(ROCKET, 51, 22.9, 10, P, { fade: FADE }) as Array<[number, number, number]>

  const fins = [-135, -45, 135, 45]
    .map((deg) => {
      const a = deg * DEG
      const cx = Math.cos(a) * 29
      const cy = Math.sin(a) * 29
      return {
        depth: k.depthOf([cx, cy, 66], P),
        body: finSolid(deg, 20.5, 33.5, 1.8, 53, 76),
      }
    })
    .sort((a, b) => a.depth - b.depth)

  const stage1Body = G.solidOf(
    [
      [52, 22.8, 0],
      [55, 21.8, 0],
      [127, 21.8, 0],
      [130, 22.8, 0],
    ],
    ROCKET,
    P,
    { bevel: 0.4 },
  ) as k.SolidPaths
  const stage1Band1 = G.arcOf(ROCKET, 84, 21.95, P) as string
  const stage1Band2 = G.arcOf(ROCKET, 108, 21.95, P) as string

  const interstage = G.solidOf(
    [
      [130, 22.8, 0],
      [133, 21.4, 0],
      [147, 21.4, 0],
      [150, 22.8, 0],
    ],
    ROCKET,
    P,
    { bevel: 0.4 },
  ) as k.SolidPaths
  const interstageArc = G.arcOf(ROCKET, 140, 21.55, P) as string

  const stage2Body = G.solidOf(
    [
      [150, 22.6, 0],
      [153, 21.5, 0],
      [183, 21.5, 0],
      [186, 22.0, 0],
    ],
    ROCKET,
    P,
    { bevel: 0.4 },
  ) as k.SolidPaths
  const stage2Band = G.arcOf(ROCKET, 168, 21.65, P) as string

  const fairing = buildFairing()

  // Centerline drafting axis & elevation reference ticks
  const axisTop = k.iso([0, 0, 260], P)
  const axisBot = k.iso([0, 0, -14], P)
  const stationTicks = [52, 130, 186].map((z) => {
    const pL = k.iso(G.pointOf(ROCKET, z, 28, 135 * DEG), P)
    const pR = k.iso(G.pointOf(ROCKET, z, 28, -45 * DEG), P)
    return { z, left: pL, right: pR }
  })

  // 5 3D-anchored blueprint callouts with elbowed leader lines & scribble boxes
  const aFairing = k.iso(G.pointOf(ROCKET, 214, 15, -45 * DEG), P)
  const aUpper = k.iso(G.pointOf(ROCKET, 164, 22, 135 * DEG), P)
  const aCore = k.iso(G.pointOf(ROCKET, 106, 22, -45 * DEG), P)
  const aFin = k.iso(G.pointOf(ROCKET, 64, 30, 135 * DEG), P)
  const aPad = k.iso([46, -42, 6], P)

  const makeBox = (
    id: string,
    anchor: k.Flat,
    elbow: k.Flat,
    side: "left" | "right",
    w: number,
    lines: number,
    seed: number,
    hasGlyph = false,
  ): CalloutSpec => {
    const h = 11 + lines * 7.5
    const x = side === "right" ? elbow[0] : elbow[0] - w
    const y = elbow[1] - h / 2
    const padL = hasGlyph ? 17 : 7
    const kneeX = anchor[0] + (elbow[0] - anchor[0]) * 0.42
    const leader = `M ${anchor[0].toFixed(1)} ${anchor[1].toFixed(1)} L ${kneeX.toFixed(1)} ${elbow[1].toFixed(1)} L ${elbow[0].toFixed(1)} ${elbow[1].toFixed(1)}`
    const lineSpecs = Array.from({ length: lines }, (_, idx) =>
      makeEditableScribbleLine(
        x + padL,
        y + 8.5 + idx * 7.2,
        w - padL - 7 - (idx === lines - 1 ? 6 : 0),
        seed + idx * 97,
      ),
    )
    return { id, anchor, elbow, leader, box: { x, y, w, h }, lines: lineSpecs, hasGlyph }
  }

  const callouts: CalloutSpec[] = [
    makeBox("fairing", aFairing, [aFairing[0] + 62, aFairing[1] - 14], "right", 78, 2, 101),
    makeBox("upper", aUpper, [aUpper[0] - 58, aUpper[1] - 16], "left", 84, 2, 211),
    makeBox("core", aCore, [aCore[0] + 68, aCore[1] - 4], "right", 88, 3, 307, true),
    makeBox("fin", aFin, [aFin[0] - 54, aFin[1] + 6], "left", 74, 2, 419),
    makeBox("pad", aPad, [aPad[0] + 54, aPad[1] + 6], "right", 72, 2, 523),
  ]

  // Crisp linework list used by the upward rocket sheen layer
  const rocketSheenPaths: string[] = [
    deck.outline,
    padRing.outline,
    ...clamps.map((c) => c.block.outline),
    mainBell.paths.outline,
    mainBell.band,
    engineSkirt.outline,
    ...fins.map((f) => f.body.outline),
    stage1Body.outline,
    stage1Band1,
    stage1Band2,
    interstage.outline,
    interstageArc,
    stage2Body.outline,
    stage2Band,
    fairing.paths.outline,
    fairing.shoulderArc,
    fairing.splitSeam,
  ].filter(Boolean)

  return {
    feet,
    deck,
    deckGroove,
    deckBolts,
    padRing,
    padTrench,
    padBolts,
    backClamps: clamps.filter((c) => c.depth < 0),
    frontClamps: clamps.filter((c) => c.depth >= 0),
    mainBell,
    engineSkirt,
    engineBolts,
    backFins: fins.filter((f) => f.depth < 0),
    frontFins: fins.filter((f) => f.depth >= 0),
    stage1Body,
    stage1Band1,
    stage1Band2,
    interstage,
    interstageArc,
    stage2Body,
    stage2Band,
    fairing,
    axisTop,
    axisBot,
    stationTicks,
    callouts,
    rocketSheenPaths,
  }
})()

export function RocketBlueprint({ theme }: { theme: "dark" | "light" }) {
  const isLight = theme === "light"
  const baseOpacity = isLight ? 0.46 : 0.5
  const ink = isLight ? "#4c8a82" : "#9487c2"
  const inkFaint = isLight ? "#9dbbb7" : "#4b4368"
  const sheenInk = isLight ? "#2ba899" : "#c8bffa"
  const boxFill = isLight ? "rgba(240, 248, 246, 0.58)" : "rgba(26, 23, 38, 0.55)"

  const [lineVariants, setLineVariants] = React.useState<number[][]>(() =>
    GEO.callouts.map((c) => c.lines.map(() => 0)),
  )
  const scanGradRef = React.useRef<SVGLinearGradientElement | null>(null)
  const rocketSheenGroupRef = React.useRef<SVGGElement | null>(null)
  const leaderSheenRefs = React.useRef<Array<SVGPathElement | null>>([])
  const anchorPulseRefs = React.useRef<Array<SVGCircleElement | null>>([])
  const boxGlowRefs = React.useRef<Array<SVGRectElement | null>>([])
  const scribbleTailRefs = React.useRef<Array<Array<SVGGElement | null>>>(
    GEO.callouts.map(() => []),
  )

  React.useEffect(() => {
    if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let cancelled = false
    const timers: number[] = []
    let activeRaf = 0
    const activeAnims = new Set<Animation>()

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => resolve(), ms)
        timers.push(id)
      })

    const track = (anim: Animation | undefined) => {
      if (!anim) return Promise.resolve()
      activeAnims.add(anim)
      return anim.finished.then(
        () => { activeAnims.delete(anim) },
        () => { activeAnims.delete(anim) },
      )
    }

    const runLeaderSheen = async (idx: number, duration = 1150) => {
      const path = leaderSheenRefs.current[idx]
      const dot = anchorPulseRefs.current[idx]
      const box = boxGlowRefs.current[idx]
      if (!path) return
      const L = Math.max(1, path.getTotalLength())
      const dashLen = Math.max(16, L * 0.3)
      path.style.strokeDasharray = `${dashLen.toFixed(1)}px ${(L + dashLen + 12).toFixed(1)}px`
      const jobs: Array<Promise<void>> = []
      if (dot) {
        jobs.push(
          track(
            dot.animate(
              [{ opacity: 0, transform: "scale(0.8)" }, { opacity: 0.38, transform: "scale(1.2)", offset: 0.25 }, { opacity: 0, transform: "scale(1.4)" }],
              { duration: 720, easing: "ease-out" },
            ),
          ),
        )
      }
      jobs.push(
        track(
          path.animate(
            [
              { strokeDashoffset: `${(dashLen * 1.05).toFixed(1)}px`, opacity: 0 },
              { strokeDashoffset: `${(dashLen * 0.25).toFixed(1)}px`, opacity: 0.42, offset: 0.14 },
              { strokeDashoffset: `${(-L * 0.8).toFixed(1)}px`, opacity: 0.38, offset: 0.8 },
              { strokeDashoffset: `${(-L - dashLen * 0.2).toFixed(1)}px`, opacity: 0 },
            ],
            { duration, easing: "cubic-bezier(.35,0,.25,1)" },
          ),
        ),
      )
      if (box) {
        jobs.push(
          track(
            box.animate(
              [{ opacity: 0 }, { opacity: 0, offset: 0.58 }, { opacity: 0.34, offset: 0.78 }, { opacity: 0 }],
              { duration: duration + 320, easing: "ease-out" },
            ),
          ),
        )
      }
      await Promise.all(jobs)
    }

    const runRocketSheen = () =>
      new Promise<void>((resolve) => {
        const grad = scanGradRef.current
        const group = rocketSheenGroupRef.current
        if (!grad || !group) {
          resolve()
          return
        }
        const duration = 2200
        const bandHalf = 38
        const startY = 318
        const endY = -42
        const t0 = performance.now()
        const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

        const step = (now: number) => {
          if (cancelled) {
            group.style.opacity = "0"
            resolve()
            return
          }
          const raw = Math.min(1, (now - t0) / duration)
          const p = ease(raw)
          const cy = startY + (endY - startY) * p
          grad.setAttribute("y1", (cy - bandHalf).toFixed(1))
          grad.setAttribute("y2", (cy + bandHalf).toFixed(1))
          const env = raw < 0.12 ? raw / 0.12 : raw > 0.84 ? (1 - raw) / 0.16 : 1
          group.style.opacity = (0.36 * Math.max(0, env)).toFixed(3)
          if (raw < 1) {
            activeRaf = requestAnimationFrame(step)
          } else {
            group.style.opacity = "0"
            resolve()
          }
        }
        activeRaf = requestAnimationFrame(step)
      })

    const runSlightNoteEdit = async (boxIdx: number, lineIdx: number) => {
      const oldGroup = scribbleTailRefs.current[boxIdx]?.[lineIdx]
      if (!oldGroup) return
      const restOp = baseOpacity * (lineIdx === 0 ? 0.9 : 0.68)
      const peakOp = Math.min(0.72, baseOpacity + 0.24)
      const oldWords = [...oldGroup.querySelectorAll<SVGPathElement>("path[data-scribble-word]")]
      if (oldWords.length === 0) return

      // Erase backwards from the end, scribble by scribble (rightmost word first)
      for (let wi = oldWords.length - 1; wi >= 0; wi--) {
        if (cancelled) return
        const word = oldWords[wi]!
        const L = Math.max(1, word.getTotalLength())
        const dash = `${(L + 2).toFixed(1)}px ${(L + 2).toFixed(1)}px`
        word.style.filter = "url(#bp-glow)"
        await track(
          word.animate(
            [
              { strokeDasharray: dash, strokeDashoffset: "0px", stroke: ink, strokeWidth: "0.85", opacity: restOp },
              { strokeDasharray: dash, strokeDashoffset: `${(L * 0.12).toFixed(1)}px`, stroke: sheenInk, strokeWidth: "1.0", opacity: peakOp, offset: 0.18 },
              { strokeDasharray: dash, strokeDashoffset: `${(L + 2).toFixed(1)}px`, stroke: sheenInk, strokeWidth: "0.95", opacity: 0 },
            ],
            { duration: 360, easing: "cubic-bezier(.35,0,.65,1)", fill: "forwards" },
          ),
        )
        if (cancelled) return
        if (wi > 0) await wait(55)
      }

      await wait(220)
      if (cancelled) return
      flushSync(() => {
        setLineVariants((prev) =>
          prev.map((lines, bi) =>
            bi === boxIdx ? lines.map((v, li) => (li === lineIdx ? (v + 1) % 3 : v)) : lines,
          ),
        )
      })

      const newGroup = scribbleTailRefs.current[boxIdx]?.[lineIdx]
      if (!newGroup) return
      const newWords = [...newGroup.querySelectorAll<SVGPathElement>("path[data-scribble-word]")]
      // Pre-hide all new words so they write in sequentially left-to-right
      const wordLengths = newWords.map((word) => {
        const L = Math.max(1, word.getTotalLength())
        const dash = `${(L + 2).toFixed(1)}px ${(L + 2).toFixed(1)}px`
        word.style.strokeDasharray = dash
        word.style.strokeDashoffset = `${(L + 2).toFixed(1)}px`
        word.style.opacity = "0"
        return { L, dash }
      })

      for (let wi = 0; wi < newWords.length; wi++) {
        if (cancelled) return
        const word = newWords[wi]!
        const { L, dash } = wordLengths[wi]!
        word.style.filter = "url(#bp-glow)"
        await track(
          word.animate(
            [
              { strokeDasharray: dash, strokeDashoffset: `${(L + 2).toFixed(1)}px`, stroke: sheenInk, strokeWidth: "1.0", opacity: 0.32 },
              { strokeDasharray: dash, strokeDashoffset: "0px", stroke: sheenInk, strokeWidth: "1.0", opacity: peakOp, offset: 0.72 },
              { strokeDasharray: dash, strokeDashoffset: "0px", stroke: ink, strokeWidth: "0.85", opacity: restOp },
            ],
            { duration: 420, easing: "cubic-bezier(.25,.1,.25,1)" },
          ),
        )
        word.style.strokeDasharray = ""
        word.style.strokeDashoffset = ""
        word.style.opacity = String(restOp)
        word.style.filter = ""
        if (cancelled) return
        if (wi < newWords.length - 1) await wait(55)
      }
    }

    // Independent rotations so leader sheens and slight note edits visit different boxes
    const sheenOrder = [0, 2, 4, 1, 3] as const
    const editOrder: ReadonlyArray<readonly [number, number]> = [
      [3, 1],
      [1, 0],
      [2, 2],
      [4, 1],
      [0, 1],
      [2, 1],
    ]
    let sheenCursor = 0
    let editCursor = 0
    const nextSheenBox = () => sheenOrder[sheenCursor++ % sheenOrder.length]!
    const nextEditTarget = () => editOrder[editCursor++ % editOrder.length]!

    const loop = async () => {
      await wait(1600)
      while (!cancelled) {
        await runLeaderSheen(nextSheenBox())
        if (cancelled) break
        await wait(4400)
        if (cancelled) break

        await runRocketSheen()
        if (cancelled) break
        await wait(4800)
        if (cancelled) break

        const [boxIdx, lineIdx] = nextEditTarget()
        await runSlightNoteEdit(boxIdx, lineIdx)
        if (cancelled) break
        await wait(5200)
        if (cancelled) break

        await runLeaderSheen(nextSheenBox())
        if (cancelled) break
        await wait(4600)
      }
    }

    void loop()
    return () => {
      cancelled = true
      if (activeRaf) cancelAnimationFrame(activeRaf)
      timers.forEach((id) => window.clearTimeout(id))
      activeAnims.forEach((a) => a.cancel())
    }
  }, [baseOpacity, ink, sheenInk])
  const blueprintVars: React.CSSProperties = isLight
    ? {
        width: "468px",
        maxWidth: "92vw",
        pointerEvents: "none",
        userSelect: "none",
        ["--anatomy-paper" as string]: "#ffffff",
        ["--anatomy-face" as string]: "#f7fbfa",
        ["--anatomy-top" as string]: "#f9fcfb",
        ["--anatomy-shade-0" as string]: "#edf5f4",
        ["--anatomy-shade-1" as string]: "#f1f7f6",
        ["--anatomy-shade-2" as string]: "#f5faf9",
        ["--anatomy-shade-3" as string]: "#f8fcfb",
        ["--anatomy-lit-top" as string]: "#f2f8f7",
        ["--anatomy-lit-shade" as string]: "#ebf4f2",
        ["--anatomy-hi" as string]: "#3f7f77",
        ["--anatomy-mid" as string]: "#72a19b",
        ["--anatomy-lo" as string]: "#a3c2be",
        ["--anatomy-faint" as string]: "#cde0dd",
        ["--anatomy-lit" as string]: "#2d6b64",
        ["--anatomy-dot" as string]: "#4c8a82",
        ["--anatomy-halo-opacity" as string]: "0",
        ["--anatomy-weight" as string]: "0.7px",
      }
    : {
        width: "468px",
        maxWidth: "92vw",
        pointerEvents: "none",
        userSelect: "none",
        ["--anatomy-paper" as string]: "#111111",
        ["--anatomy-face" as string]: "#171520",
        ["--anatomy-top" as string]: "#191623",
        ["--anatomy-shade-0" as string]: "#13121a",
        ["--anatomy-shade-1" as string]: "#15131e",
        ["--anatomy-shade-2" as string]: "#181622",
        ["--anatomy-shade-3" as string]: "#1a1826",
        ["--anatomy-lit-top" as string]: "#1e1b2c",
        ["--anatomy-lit-shade" as string]: "#191726",
        ["--anatomy-hi" as string]: "#9b8ec9",
        ["--anatomy-mid" as string]: "#6b6091",
        ["--anatomy-lo" as string]: "#463f61",
        ["--anatomy-faint" as string]: "#302b42",
        ["--anatomy-lit" as string]: "#b2a6dc",
        ["--anatomy-dot" as string]: "#9487c2",
        ["--anatomy-halo-opacity" as string]: "0",
        ["--anatomy-weight" as string]: "0.7px",
      }

  return (
    <div
      className="iso"
      data-theme={isLight ? "light" : undefined}
      data-rocket-blueprint
      style={blueprintVars}
    >
      <IsoFigure width={W} height={H} label="Faded engineering blueprint of an isometric rocket with technical callouts">
        <defs>
          <filter id="bp-glow" filterUnits="userSpaceOnUse" x="-20" y="-20" width={W + 40} height={H + 40}>
            <feGaussianBlur stdDeviation="1.15" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="bp-grid" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke={inkFaint} strokeWidth="0.45" opacity="0.35" />
          </pattern>
          <radialGradient id="bp-fade" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="68%" stopColor="white" stopOpacity="0.45" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="bp-grid-mask">
            <rect x="0" y="0" width={W} height={H} fill="url(#bp-fade)" />
          </mask>
          <linearGradient id="bp-scan-grad" ref={scanGradRef} gradientUnits="userSpaceOnUse" x1="0" y1="300" x2="0" y2="376">
            <stop offset="0%" stopColor={sheenInk} stopOpacity="0" />
            <stop offset="50%" stopColor={sheenInk} stopOpacity="1" />
            <stop offset="100%" stopColor={sheenInk} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle drafting grid + centerline axis */}
        <g data-blueprint-guides opacity={baseOpacity}>
          <rect x="0" y="0" width={W} height={H} fill="url(#bp-grid)" mask="url(#bp-grid-mask)" />
          <line
            x1={GEO.axisTop[0]}
            y1={GEO.axisTop[1]}
            x2={GEO.axisBot[0]}
            y2={GEO.axisBot[1]}
            stroke={inkFaint}
            strokeWidth="0.65"
            strokeDasharray="5 3 1.2 3"
            opacity="0.7"
          />
          {GEO.stationTicks.map((t) => (
            <g key={t.z} stroke={inkFaint} strokeWidth="0.6" opacity="0.55">
              <line x1={t.left[0] - 8} y1={t.left[1]} x2={t.left[0] - 2} y2={t.left[1]} />
              <line x1={t.right[0] + 2} y1={t.right[1]} x2={t.right[0] + 8} y2={t.right[1]} />
            </g>
          ))}
          {/* Corner registration ticks */}
          <g stroke={inkFaint} strokeWidth="0.7" fill="none" opacity="0.55">
            <path d="M 16 26 L 16 16 L 26 16" />
            <path d={`M ${W - 26} 16 L ${W - 16} 16 L ${W - 16} 26`} />
            <path d={`M 16 ${H - 26} L 16 ${H - 16} L 26 ${H - 16}`} />
            <path d={`M ${W - 26} ${H - 16} L ${W - 16} ${H - 16} L ${W - 16} ${H - 26}`} />
          </g>
        </g>

        {/* Static Isometric Rocket */}
        <g data-blueprint-rocket opacity={baseOpacity}>
          {GEO.feet.map((foot, i) => (
            <Solid key={i} paths={foot} tone="lo" crease="faint" />
          ))}
          <Solid
            paths={GEO.deck}
            tone="lo"
            crease="faint"
            inner={
              <>
                <Line d={GEO.deckGroove} tone="faint" />
                <Dots points={GEO.deckBolts} tone="mid" size={0.5} />
              </>
            }
          />
          <Solid paths={GEO.padTrench} tone="lo" crease="none" />
          <Solid paths={GEO.padRing} tone="mid" crease="faint" inner={<Dots points={GEO.padBolts} tone="mid" size={0.45} />} />

          {GEO.backClamps.map((c, i) => (
            <Solid key={`bc-${i}`} paths={c.block} tone="mid" crease="faint" />
          ))}

          <Solid paths={GEO.mainBell.paths} tone="hi" crease="none" inner={<Line d={GEO.mainBell.band} tone="lo" />} />
          <Solid paths={GEO.engineSkirt} tone="hi" crease="faint" inner={<Dots points={GEO.engineBolts} tone="mid" size={0.45} />} />

          {GEO.backFins.map((f, i) => (
            <Solid key={`bf-${i}`} paths={f.body} tone="mid" crease="faint" />
          ))}
          <Solid
            paths={GEO.stage1Body}
            tone="hi"
            crease="faint"
            inner={
              <>
                <Line d={GEO.stage1Band1} tone="lo" />
                <Line d={GEO.stage1Band2} tone="lo" />
              </>
            }
          />
          {GEO.frontFins.map((f, i) => (
            <Solid key={`ff-${i}`} paths={f.body} tone="hi" crease="faint" />
          ))}

          <Solid paths={GEO.interstage} tone="mid" crease="faint" inner={<Line d={GEO.interstageArc} tone="lo" />} />
          <Solid paths={GEO.stage2Body} tone="hi" crease="faint" inner={<Line d={GEO.stage2Band} tone="lo" />} />
          <Solid
            paths={GEO.fairing.paths}
            tone="hi"
            crease="none"
            lit
            inner={
              <>
                <Line d={GEO.fairing.shoulderArc} tone="mid" />
                <Line d={GEO.fairing.splitSeam} tone="mid" />
              </>
            }
          />

          {GEO.frontClamps.map((c, i) => (
            <Solid key={`fc-${i}`} paths={c.block} tone="mid" crease="faint" />
          ))}
        </g>

        {/* Upward rocket light sheen (gradient stroke strictly on rocket linework) */}
        <g
          ref={rocketSheenGroupRef}
          data-rocket-sheen
          filter="url(#bp-glow)"
          fill="none"
          stroke="url(#bp-scan-grad)"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ opacity: 0 }}
        >
          {GEO.rocketSheenPaths.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>

        {/* Engineer's Callout Leader Lines + Scribble Boxes */}
        <g data-blueprint-callouts>
          {GEO.callouts.map((c, ci) => {
            const perLineVariants = lineVariants[ci] ?? []
            return (
              <g key={c.id} data-callout={c.id}>
                <g opacity={baseOpacity}>
                  <path d={c.leader} fill="none" stroke={ink} strokeWidth="0.75" opacity="0.78" />
                  <circle cx={c.anchor[0]} cy={c.anchor[1]} r="2" fill={isLight ? "#ffffff" : "#111111"} stroke={ink} strokeWidth="0.9" />
                  <rect
                    x={c.box.x}
                    y={c.box.y}
                    width={c.box.w}
                    height={c.box.h}
                    rx="2"
                    fill={boxFill}
                    stroke={ink}
                    strokeWidth="0.75"
                    opacity="0.85"
                  />
                  {/* Tiny corner tick inside box */}
                  <path
                    d={`M ${c.box.x + 2} ${c.box.y + 5} L ${c.box.x + 2} ${c.box.y + 2} L ${c.box.x + 5} ${c.box.y + 2}`}
                    fill="none"
                    stroke={inkFaint}
                    strokeWidth="0.6"
                    opacity="0.75"
                  />
                  {c.hasGlyph ? (
                    <g stroke={ink} strokeWidth="0.7" fill="none" opacity="0.7">
                      <circle cx={c.box.x + 9.5} cy={c.box.y + c.box.h / 2} r="3.4" />
                      <line x1={c.box.x + 9.5} y1={c.box.y + c.box.h / 2 - 5} x2={c.box.x + 9.5} y2={c.box.y + c.box.h / 2 + 5} />
                      <line x1={c.box.x + 4.5} y1={c.box.y + c.box.h / 2} x2={c.box.x + 14.5} y2={c.box.y + c.box.h / 2} />
                    </g>
                  ) : null}
                </g>

                {/* Subtle leader sheen, anchor pulse, and box edge highlight */}
                <path
                  ref={(el) => { leaderSheenRefs.current[ci] = el }}
                  d={c.leader}
                  filter="url(#bp-glow)"
                  fill="none"
                  stroke={sheenInk}
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  opacity="0"
                />
                <circle
                  ref={(el) => { anchorPulseRefs.current[ci] = el }}
                  cx={c.anchor[0]}
                  cy={c.anchor[1]}
                  r="4.5"
                  filter="url(#bp-glow)"
                  fill="none"
                  stroke={sheenInk}
                  strokeWidth="0.9"
                  opacity="0"
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
                <rect
                  ref={(el) => { boxGlowRefs.current[ci] = el }}
                  x={c.box.x}
                  y={c.box.y}
                  width={c.box.w}
                  height={c.box.h}
                  rx="2"
                  filter="url(#bp-glow)"
                  fill="none"
                  stroke={sheenInk}
                  strokeWidth="0.9"
                  opacity="0"
                />

                {/* Scribble notes (prefix stays intact; tail words erase backwards scribble by scribble) */}
                <g>
                  {c.lines.map((line, idx) => {
                    const variant = perLineVariants[idx] ?? 0
                    const tailWords = line.suffixVariants[variant] ?? line.suffixVariants[0]
                    const restOp = baseOpacity * (idx === 0 ? 0.9 : 0.68)
                    return (
                      <React.Fragment key={idx}>
                        {line.prefixWords.map((d, pi) => (
                          <path
                            key={`p-${pi}`}
                            d={d}
                            fill="none"
                            stroke={ink}
                            strokeWidth="0.85"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity={restOp}
                          />
                        ))}
                        <g
                          key={`t-${idx}-${variant}`}
                          ref={(el) => {
                            const row = scribbleTailRefs.current[ci]
                            if (row) row[idx] = el
                          }}
                          data-scribble-tail
                        >
                          {tailWords.map((d, wi) => (
                            <path
                              key={wi}
                              data-scribble-word
                              d={d}
                              fill="none"
                              stroke={ink}
                              strokeWidth="0.85"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              opacity={restOp}
                            />
                          ))}
                        </g>
                      </React.Fragment>
                    )
                  })}
                </g>
              </g>
            )
          })}
        </g>
      </IsoFigure>
    </div>
  )
}
