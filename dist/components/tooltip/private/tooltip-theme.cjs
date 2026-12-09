let _visx_vendor_d3_color = require("@visx/vendor/d3-color");
let _wordpress_theme = require("@wordpress/theme");
let react = require("react");
const require_use_chart_scope_element = require("../../../providers/chart-scope/use-chart-scope-element.cjs");
const require_resolve_css_var = require("../../../utils/resolve-css-var.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/components/tooltip/private/tooltip-theme.tsx
const DEFAULT_SURFACE = "#1e1e1e";
const TOOLTIP_SURFACE = `var(--a8c-charts-color-tooltip-surface, ${DEFAULT_SURFACE})`;
const toSeed = (value) => {
	const parsed = value ? (0, _visx_vendor_d3_color.color)(value) : null;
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
	const scopeElement = require_use_chart_scope_element.useChartScopeElement();
	const color = (0, react.useMemo)(() => ({ background: toSeed(require_resolve_css_var.resolveCssVariable(TOOLTIP_SURFACE, scopeElement)) }), [scopeElement]);
	if (!_wordpress_theme.ThemeProvider) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_theme.ThemeProvider, {
		color,
		children
	});
};
exports.TooltipTheme = TooltipTheme;

//# sourceMappingURL=tooltip-theme.cjs.map