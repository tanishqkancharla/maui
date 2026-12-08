import * as stylex from "@stylexjs/stylex"
import { StrictMode, lazy, Suspense } from "react"
import ReactDOM from "react-dom/client"
import { useRoute } from "wouter"
import { MauiProvider } from "./MauiProvider"
import { Maui } from "./pages/Maui"
import { HaloPage } from "./pages/GalleryDeferredPages"
import { colors } from "./tokens/tokens.stylex"

// Vite 8 bundledDev does not serve unbundled `/@id/virtual:stylex:runtime`
// script tags injected into index.html; importing it from the entry bundles
// StyleX's dev CSS updater so lazy-loaded routes and HMR refresh styles live.
if (import.meta.env.DEV) {
	void import("virtual:stylex:runtime")
}

const AgentationDev = import.meta.env.DEV
	? lazy(() =>
			import("./dev/AgentationDev").then((module) => ({
				default: module.AgentationDev,
			})),
		)
	: () => null

Object.defineProperty(Array.prototype, "last", {
	get() {
		return this[this.length - 1]
	},
})

Object.defineProperty(Array.prototype, "first", {
	get() {
		return this[0]
	},
})

const COMPACT = "@media (max-width: 768px)"

const styles = stylex.create({
	app: {
		backgroundColor: colors.bgApp,
		width: "100vw",
		height: "100vh",
		paddingTop: { default: 32, [COMPACT]: 12 },
		paddingRight: { default: 32, [COMPACT]: 12 },
		paddingBottom: { default: 32, [COMPACT]: 12 },
		paddingLeft: { default: 32, [COMPACT]: 12 },
		marginTop: 0,
		marginRight: "auto",
		marginBottom: 0,
		marginLeft: "auto",
		maxWidth: 1280,
		color: colors.gray12,
		overflow: "hidden",
	},
})

function AppContent() {
	const [isHalo] = useRoute("/halo")
	if (isHalo) return <HaloPage />

	return (
		<main {...stylex.props(styles.app)}>
			<Maui />
		</main>
	)
}

function App() {
	const [isHalo] = useRoute("/halo")
	return (
		<MauiProvider>
			<Suspense fallback={null}>
				<AppContent />
			</Suspense>
			{import.meta.env.DEV && !isHalo && (
				<Suspense fallback={null}>
					<AgentationDev />
				</Suspense>
			)}
		</MauiProvider>
	)
}

function replaceHashRouteWithPath() {
	const { hash, search } = window.location
	if (!hash.startsWith("#/")) {
		return
	}

	window.history.replaceState(null, "", `${hash.slice(1)}${search}`)
}

function run() {
	replaceHashRouteWithPath()

	const appRoot = document.querySelector("#app")
	if (!appRoot) {
		throw new Error("Could not find #app element in dom.")
	}

	const root = ReactDOM.createRoot(appRoot)

	root.render(
		<StrictMode>
			<App />
		</StrictMode>,
	)
}

run()
