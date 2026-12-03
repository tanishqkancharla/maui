import babelParser from "@babel/eslint-parser"
import stylexPlugin from "@stylexjs/eslint-plugin"

const stylexRules = {
	"@stylexjs/valid-styles": "error",
	"@stylexjs/no-unused": "error",
	"@stylexjs/valid-shorthands": "error",
	"@stylexjs/no-legacy-contextual-styles": "error",
	"@stylexjs/enforce-extension": "error",
	"@stylexjs/no-conflicting-props": "error",
}

export default [
	{
		files: ["src/**/*.ts"],
		languageOptions: {
			parser: babelParser,
			parserOptions: {
				requireConfigFile: false,
				babelOptions: {
					plugins: ["@babel/plugin-syntax-typescript"],
				},
			},
		},
		plugins: { "@stylexjs": stylexPlugin },
		rules: stylexRules,
	},
	{
		files: ["src/**/*.tsx"],
		languageOptions: {
			parser: babelParser,
			parserOptions: {
				requireConfigFile: false,
				babelOptions: {
					plugins: [
						["@babel/plugin-syntax-typescript", { isTSX: true }],
						"@babel/plugin-syntax-jsx",
					],
				},
			},
		},
		plugins: { "@stylexjs": stylexPlugin },
		rules: stylexRules,
	},
]
