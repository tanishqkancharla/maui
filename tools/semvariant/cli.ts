import { realpathSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { runSemvariant } from "./semvariant"

// Adapted from Halo for Maui's npm/tsx toolchain; see NOTICE.
const root = realpathSync(fileURLToPath(new URL("../..", import.meta.url)))
const result = runSemvariant(root, process.argv.slice(2))
if (result instanceof Error) {
	console.error(result.message)
	process.exitCode = 1
} else {
	console.log(result)
}
