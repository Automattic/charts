let _visx_xychart = require("@visx/xychart");
let react = require("react");
const require_use_global_charts_theme = require("../providers/chart-context/hooks/use-global-charts-theme.cjs");
const require_catalog_pointers = require("../providers/chart-context/private/catalog-pointers.cjs");
const require_use_chart_scope_element = require("../providers/chart-scope/use-chart-scope-element.cjs");
const require_resolve_css_var = require("../utils/resolve-css-var.cjs");
const require_resolve_font_size = require("../utils/resolve-font-size.cjs");
// src/hooks/use-xychart-theme.ts
const STARTS_LIKE_A_NUMBER = /^[+-]?[\d.]/;
const NON_NEGATIVE_CSS_NUMBER = /^\+?(?:\d*\.)?\d+(?:e[+-]?\d+)?(?:[a-z]+|%)?$/i;
const isRenderableFontSize = (fontSize) => {
	if (typeof fontSize === "number") return require_resolve_font_size.resolveFontSize(fontSize) !== void 0;
	const value = fontSize.trim();
	if (!STARTS_LIKE_A_NUMBER.test(value)) return true;
	return NON_NEGATIVE_CSS_NUMBER.test(value) && Number.isFinite(parseFloat(value));
};
const withRenderableFontSize = (style) => {
	if (style?.fontSize === void 0 || isRenderableFontSize(style.fontSize)) return style;
	const rest = { ...style };
	delete rest.fontSize;
	return rest;
};
const useXYChartTheme = (data) => {
	const theme = require_use_global_charts_theme.useGlobalChartsTheme();
	const scopeElement = require_use_chart_scope_element.useChartScopeElement();
	const seriesColorKey = JSON.stringify((data ?? []).map((series) => series.options?.stroke).filter((color) => Boolean(color)));
	return (0, react.useMemo)(() => {
		const resolve = require_resolve_css_var.createCssVariableResolver(scopeElement);
		const resolveColor = (value) => value ? resolve(value) ?? value : value;
		const paletteColors = [...JSON.parse(seriesColorKey), ...require_catalog_pointers.CATALOG_POINTERS.series].map((color) => resolveColor(color)).filter((color) => Boolean(color) && !color.includes("var("));
		return (0, _visx_xychart.buildChartTheme)({
			...theme,
			gridColor: "",
			gridColorDark: "",
			colors: paletteColors,
			backgroundColor: resolveColor(require_catalog_pointers.CATALOG_POINTERS.background),
			htmlLabel: { color: require_catalog_pointers.CATALOG_POINTERS.labelAxis },
			gridStyles: {
				...theme.gridStyles,
				stroke: require_catalog_pointers.CATALOG_POINTERS.grid
			},
			xAxisLineStyles: {
				...theme.xAxisLineStyles,
				stroke: require_catalog_pointers.CATALOG_POINTERS.axisX
			},
			xTickLineStyles: {
				...theme.xTickLineStyles,
				stroke: require_catalog_pointers.CATALOG_POINTERS.tickX
			},
			yAxisLineStyles: { stroke: require_catalog_pointers.CATALOG_POINTERS.axisY },
			yTickLineStyles: { stroke: require_catalog_pointers.CATALOG_POINTERS.tickY },
			svgLabelSmall: {
				...withRenderableFontSize(theme.svgLabelSmall),
				fill: require_catalog_pointers.CATALOG_POINTERS.labelAxis
			},
			svgLabelBig: withRenderableFontSize(theme.svgLabelBig)
		});
	}, [
		theme,
		seriesColorKey,
		scopeElement
	]);
};
exports.useXYChartTheme = useXYChartTheme;

//# sourceMappingURL=use-xychart-theme.cjs.map