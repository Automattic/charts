import { buildChartTheme } from "@visx/xychart";
import { useMemo } from "react";
import { useGlobalChartsTheme } from "../providers/chart-context/hooks/use-global-charts-theme.js";
import { CATALOG_POINTERS } from "../providers/chart-context/private/catalog-pointers.js";
import { useChartScopeElement } from "../providers/chart-scope/use-chart-scope-element.js";
import { createCssVariableResolver } from "../utils/resolve-css-var.js";
import { resolveFontSize } from "../utils/resolve-font-size.js";
// src/hooks/use-xychart-theme.ts
const STARTS_LIKE_A_NUMBER = /^[+-]?[\d.]/;
const NON_NEGATIVE_CSS_NUMBER = /^\+?(?:\d*\.)?\d+(?:e[+-]?\d+)?(?:[a-z]+|%)?$/i;
const isRenderableFontSize = (fontSize) => {
	if (typeof fontSize === "number") return resolveFontSize(fontSize) !== void 0;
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
	const theme = useGlobalChartsTheme();
	const scopeElement = useChartScopeElement();
	const seriesColorKey = JSON.stringify((data ?? []).map((series) => series.options?.stroke).filter((color) => Boolean(color)));
	return useMemo(() => {
		const resolve = createCssVariableResolver(scopeElement);
		const resolveColor = (value) => value ? resolve(value) ?? value : value;
		const paletteColors = [...JSON.parse(seriesColorKey), ...CATALOG_POINTERS.series].map((color) => resolveColor(color)).filter((color) => Boolean(color) && !color.includes("var("));
		return buildChartTheme({
			...theme,
			gridColor: "",
			gridColorDark: "",
			colors: paletteColors,
			backgroundColor: resolveColor(CATALOG_POINTERS.background),
			htmlLabel: { color: CATALOG_POINTERS.labelAxis },
			gridStyles: {
				...theme.gridStyles,
				stroke: CATALOG_POINTERS.grid
			},
			xAxisLineStyles: {
				...theme.xAxisLineStyles,
				stroke: CATALOG_POINTERS.axisX
			},
			xTickLineStyles: {
				...theme.xTickLineStyles,
				stroke: CATALOG_POINTERS.tickX
			},
			yAxisLineStyles: { stroke: CATALOG_POINTERS.axisY },
			yTickLineStyles: { stroke: CATALOG_POINTERS.tickY },
			svgLabelSmall: {
				...withRenderableFontSize(theme.svgLabelSmall),
				fill: CATALOG_POINTERS.labelAxis
			},
			svgLabelBig: withRenderableFontSize(theme.svgLabelBig)
		});
	}, [
		theme,
		seriesColorKey,
		scopeElement
	]);
};
export { useXYChartTheme };

//# sourceMappingURL=use-xychart-theme.js.map