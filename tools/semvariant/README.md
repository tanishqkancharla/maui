# Semvariant

Repository-local guidance CLI adapted from Halo at `536cffe316681229cbb4b76984dfe98299572672` (see NOTICE and LICENSE). It uses Maui's existing npm/tsx toolchain and the development-only `errore` dependency; it is not a library export or a published package dependency.

```sh
npm run semvariant -- context src/components/Button.tsx --full
npm run semvariant -- context --staged --full
npm run semvariant -- context --diff HEAD --full
npm run semvariant -- search package
npm run semvariant -- show R0003
npm run semvariant -- generate
npm run semvariant:check
npm run check
```

Canonical rules live in `rules/RNNNN.md`; generated `AGENTS.md` files index titles at their scopes. Path context includes the path's ancestors, not siblings or all descendants. Pass untracked files explicitly. `--diff` compares the current working tree against a revision, not a pull-request merge base.

The check validates rule structure and guide drift, and also typechecks, formats, and tests the tool. Retrieval fails on invalid rules or stale indexes. Generation preserves authored guides and repairs only generator-owned ones. Checks do not evaluate an agent's obedience to prose rules.

`npm run check` runs the semvariant check, repository typecheck, and Vitest in one-shot mode. Library builds and tarball verification remain explicit commands for package changes. The existing release workflow checks semvariant before building and staging a package; this does not change npm approval or deployment policy.
