import { Code } from "../components/Code"
import { CodeBlock } from "../components/CodeBlock"
import { Prose } from "../components/Prose"
import { pageStyles } from "./pageStyles"
import { H2, H3, Li, Link, P, Ul } from "../components/Typography"

export function ReadmePage() {
	return (
		<Prose style={pageStyles.prose}>
			<H2>README</H2>
			<P>
				Maui is an open-source, TypeScript-first design system styled with{" "}
				<Link href="https://stylexjs.com">StyleX</Link>. It is developed as part
				of <Link href="https://gethalo.dev">Halo</Link>. This site is a gallery
				of its tokens, components, patterns, and demo apps.
			</P>
			<Ul>
				<Li>
					Source:{" "}
					<Link href="https://github.com/tanishqkancharla/maui">
						github.com/tanishqkancharla/maui
					</Link>
				</Li>
				<Li>
					Package:{" "}
					<Link href="https://www.npmjs.com/package/@tanishqkancharla/maui">
						@tanishqkancharla/maui
					</Link>
				</Li>
			</Ul>

			<H3>Install</H3>
			<CodeBlock lang="sh">{`npm install @tanishqkancharla/maui @stylexjs/stylex motion
npm install -D @stylexjs/unplugin unplugin`}</CodeBlock>
			<P>
				<Code>@stylexjs/stylex</Code> and <Code>motion</Code> are required peer
				dependencies. Configure <Code>@stylexjs/unplugin</Code> in Vite so it
				compiles Maui&apos;s StyleX calls and orders StyleX layers after
				Maui&apos;s static reset and prose layers.
			</P>
			<CodeBlock lang="ts">{`// vite.config.ts
import react from "@vitejs/plugin-react"
import stylex from "@stylexjs/unplugin"
import { defineConfig } from "vite"

export default defineConfig({
	plugins: [
		stylex.vite({
			devMode: "css-only",
			devPersistToDisk: true,
			useCSSLayers: { before: ["maui.reset", "maui.prose"], prefix: "stylex" },
			externalPackages: ["@tanishqkancharla/maui"],
		}),
		react(),
	],
	experimental: { bundledDev: true },
	optimizeDeps: { include: ["react-aria-components", "motion/react"] },
})`}</CodeBlock>

			<H3>Usage</H3>
			<P>
				Import <Code>@tanishqkancharla/maui/theme.css</Code>, wrap your app in{" "}
				<Code>MauiProvider</Code>, and style custom elements with{" "}
				<Code>@tanishqkancharla/maui/tokens.stylex</Code> and open{" "}
				<Code>style</Code> props:
			</P>
			<CodeBlock lang="tsx">{`import "@tanishqkancharla/maui/theme.css"
import * as stylex from "@stylexjs/stylex"
import { MauiProvider, Button } from "@tanishqkancharla/maui"
import { space } from "@tanishqkancharla/maui/tokens.stylex"

const styles = stylex.create({
	cta: { marginTop: space.s4 },
})

function App() {
	return (
		<MauiProvider>
			<Button style={styles.cta}>Hello</Button>
		</MauiProvider>
	)
}`}</CodeBlock>
			<P>
				Light/dark colors and desktop/touch scale follow{" "}
				<Code>prefers-color-scheme</Code> and <Code>pointer: coarse</Code>{" "}
				automatically in CSS. Put <Code>themeFoucScript</Code> in an inline{" "}
				<Code>{"<script>"}</Code> in <Code>{"<head>"}</Code> only if your app
				offers manual <Code>localStorage</Code> theme or scale overrides.
			</P>

			<H3>Develop</H3>
			<CodeBlock lang="sh">{`npm install
npm run dev`}</CodeBlock>
			<P>
				Vite serves this gallery locally. Patterns and demo apps are reference
				implementations, not package components.
			</P>

			<H3>License</H3>
			<P>
				Maui is available under the{" "}
				<Link href="https://github.com/tanishqkancharla/maui/blob/main/LICENSE">
					MIT License
				</Link>
				.
			</P>

			<H3>Contact</H3>
			<P>For any questions, email tanishqkancharla3@gmail.com.</P>
		</Prose>
	)
}
