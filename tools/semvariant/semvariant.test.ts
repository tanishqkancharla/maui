import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import * as fs from "node:fs"
import * as path from "node:path"
import { fileURLToPath } from "node:url"
import { afterEach, test } from "vitest"
import { runSemvariant } from "./semvariant"

const fixtures: string[] = []

function fixture() {
	const scratch = fileURLToPath(
		new URL("../../.amp/in/orb-backup/", import.meta.url),
	)
	fs.mkdirSync(scratch, { recursive: true })
	const root = fs.mkdtempSync(path.join(scratch, "semvariant-test-"))
	fixtures.push(root)
	execFileSync("git", ["init", "--quiet", root])
	for (const directory of [
		"tools/semvariant/rules",
		"src/components",
		"scripts",
	]) {
		fs.mkdirSync(path.join(root, directory), { recursive: true })
	}
	for (const [id, scope, title] of [
		["R0001", ".", "Root policy"],
		["R0002", "src", "Source policy"],
		["R0003", "scripts", "Script policy"],
	]) {
		fs.writeFileSync(
			path.join(root, `tools/semvariant/rules/${id}.md`),
			`---\nguides: ["${scope}"]\n---\n\n# ${title}\n\nFull ${title} rationale.\n`,
		)
	}
	return root
}

function succeeds(root: string, ...args: string[]) {
	const result = runSemvariant(root, args)
	assert.equal(result instanceof Error, false, String(result))
	return result as string
}

afterEach(() => {
	for (const root of fixtures.splice(0))
		fs.rmSync(root, { recursive: true, force: true })
})

test("context inherits ancestors without sibling rules and retrieves full bodies", () => {
	const root = fixture()
	succeeds(root, "generate")
	const context = succeeds(root, "context", "src/components/New.tsx", "--full")
	assert.match(context, /R0001: Root policy/)
	assert.match(context, /R0002: Source policy/)
	assert.match(context, /Full Source policy rationale/)
	assert.doesNotMatch(context, /Script policy/)
	assert.doesNotMatch(succeeds(root, "context", "."), /Source policy/)
	assert.match(succeeds(root, "show", "r0003"), /Full Script policy rationale/)
	assert.match(succeeds(root, "search", "source"), /R0002/)
	fs.writeFileSync(path.join(root, "src/components/New.tsx"), "export {}\n")
	execFileSync("git", ["add", "src/components/New.tsx"], { cwd: root })
	assert.match(succeeds(root, "context", "--staged"), /R0002: Source policy/)
})

test("drift blocks checks and retrieval, generation repairs it without overwriting authored guides", () => {
	const root = fixture()
	succeeds(root, "generate")
	const guide = path.join(root, "src/AGENTS.md")
	const original = fs.readFileSync(guide, "utf8")
	fs.appendFileSync(guide, "\nDrift\n")
	for (const args of [["check"], ["context", "src"]]) {
		const result = runSemvariant(root, args)
		assert.ok(result instanceof Error)
		assert.match(result.message, /changed: src\/AGENTS.md/)
	}
	succeeds(root, "generate")
	assert.equal(fs.readFileSync(guide, "utf8"), original)
	assert.equal(succeeds(root, "generate"), "AGENTS.md files are up to date.")
	fs.writeFileSync(guide, "# Authored policy\n")
	const result = runSemvariant(root, ["generate"])
	assert.ok(result instanceof Error)
	assert.match(result.message, /Refusing to overwrite authored guides/)
	assert.equal(fs.readFileSync(guide, "utf8"), "# Authored policy\n")
})

test("malformed rules and escaping scopes fail instead of generating guidance", () => {
	const root = fixture()
	const rule = path.join(root, "tools/semvariant/rules/R0002.md")
	for (const [body, expected] of [
		['---\nguides: ["../outside"]\n---\n# Escape\n', /invalid guide directory/],
		['---\nguides: ["src"]\n---\n# One\n# Two\n', /exactly one nonempty H1/],
	] as const) {
		fs.writeFileSync(rule, body)
		const result = runSemvariant(root, ["generate"])
		assert.ok(result instanceof Error)
		assert.match(result.message, expected)
		assert.equal(fs.existsSync(path.join(root, "AGENTS.md")), false)
	}
})
