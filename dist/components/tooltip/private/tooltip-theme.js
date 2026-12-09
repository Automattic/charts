import { color } from "@visx/vendor/d3-color";
import { ThemeProvider } from "@wordpress/theme";
import { useMemo } from "react";
import { useChartScopeElement } from "../../../providers/chart-scope/use-chart-scope-element.js";
import { resolveCssVariable } from "../../../utils/resolve-css-var.js";
import { Fragment as Fragment$1, jsx } from "react/jsx-runtime";
// src/components/tooltip/private/tooltip-theme.tsx
const DEFAULT_SURFACE = "#1e1e1e";
const TOOLTIP_SURFACE = `var(--a8c-charts-color-tooltip-surface, ${DEFAULT_SURFACE})`;
const toSeed = (value) => {
	const parsed = value ? color(value) : null;
	return parsed && parsed.opacity === 1 ? parsed.formatHex() : DEFAULT_SURFACE;
};
/**
* Themes the tooltip box for its dark surface, as `@wordpress/ui`'s Tooltip themes its popup. The box re-declares the catalog under this theme, so every role it reads is tuned for the surface, whatever theme the chart is in.
*
* @param props          - Component props.
* @param props.children - The tooltip box.
* @return The themed box.
*/
const TooltipTheme = ({ children }) => {
	const scopeElement = useChartScopeElement();
	const color = useMemo(() => ({ background: toSeed(resolveCssVariable(TOOLTIP_SURFACE, scopeElement)) }), [scopeElement]);
	if (!ThemeProvider) return /* @__PURE__ */ jsx(Fragment$1, { children });
	return /* @__PURE__ */ jsx(ThemeProvider, {
		color,
		children
	});
};
export { TooltipTheme };

//# sourceMappingURL=tooltip-theme.js.map