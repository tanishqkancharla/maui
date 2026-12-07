import { style } from "purse-styles"
import { text } from "../tokens/text"

/**
 * Temporary Purse compatibility shim for unported Phase 4 form controls
 * (`Slider`, `Radio`, `Checkbox`, `Switch`, `Select`) and the legacy
 * `labelText` export. New StyleX code should use `textStyles.label` from
 * `../styles/presets`.
 *
 * Exit condition: delete this file once Phase 4 finishes porting form controls.
 */
export const labelText = style(
	text({ size: "xs", fontWeight: 500, color: "lowContrast" }),
	{
		userSelect: "none",
	},
)
