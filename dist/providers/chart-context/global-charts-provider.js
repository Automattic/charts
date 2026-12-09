import { createContext, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
/* empty css                            */
import { CHART_SCOPE_CLASS } from "../../styles/chart-scope-class.js";
import { createCssVariableResolver, resolveCssVariable } from "../../utils/resolve-css-var.js";
import { getItemShapeStyles, getSeriesBarStyles, getSeriesLineStyles } from "../../utils/get-styles.js";
import { isValidHexColor, normalizeColorToHex } from "../../utils/color-utils.js";
import { mergeThemes } from "../../utils/merge-themes.js";
import { sanitizeFormatting } from "../../utils/date-formatting.js";
import { ChartScopeContext } from "../chart-scope/chart-scope-context.js";
import { BACKGROUND_FALLBACK, CATALOG_POINTERS, COMPARISON_FALLBACK, LABEL_FALLBACK, LABEL_INVERSE_FALLBACK } from "./private/catalog-pointers.js";
import { createPaletteGenerator } from "./private/palette-generator.js";
import { resolveOpaqueHex } from "./private/resolve-opaque-hex.js";
import { SERIES_PALETTE_POINTERS, SERIES_SLOT_1_FALLBACK } from "./private/series-palette.js";
import { defaultTheme } from "./themes.js";
import { jsx } from "react/jsx-runtime";
// src/providers/chart-context/global-charts-provider.tsx
const PLACEHOLDER_LABEL_COLORS = [LABEL_FALLBACK, LABEL_INVERSE_FALLBACK];
const GlobalChartsContext = createContext(null);
const GlobalChartsProvider = ({ children, theme, locale, timeZone }) => {
	const [charts, setCharts] = useState(() => /* @__PURE__ */ new Map());
	const [hiddenSeries, setHiddenSeries] = useState(() => /* @__PURE__ */ new Map());
	const seededCharts = useRef(/* @__PURE__ */ new Set());
	const wrapperRef = useRef(null);
	const [scopeNode, setScopeNode] = useState(null);
	const setWrapperNode = useCallback((node) => {
		wrapperRef.current = node;
		setScopeNode(node);
	}, []);
	const providerTheme = useMemo(() => theme ? mergeThemes(defaultTheme, theme) : defaultTheme, [theme]);
	const [colorCache, setColorCache] = useState(() => ({
		colors: [],
		background: BACKGROUND_FALLBACK,
		comparison: COMPARISON_FALLBACK,
		labelColors: PLACEHOLDER_LABEL_COLORS,
		colorAt: createPaletteGenerator([SERIES_SLOT_1_FALLBACK], BACKGROUND_FALLBACK, PLACEHOLDER_LABEL_COLORS)
	}));
	const [isColorPaletteResolved, setIsColorPaletteResolved] = useState(false);
	useLayoutEffect(() => {
		setIsColorPaletteResolved(false);
		const resolvedColors = [];
		for (const color of SERIES_PALETTE_POINTERS) {
			const normalizedColor = normalizeColorToHex(color, wrapperRef.current, resolveCssVariable);
			if (isValidHexColor(normalizedColor)) resolvedColors.push(normalizedColor);
		}
		const resolveAtWrapper = createCssVariableResolver(wrapperRef.current);
		const backgroundHex = resolveOpaqueHex(CATALOG_POINTERS.background, resolveAtWrapper) ?? "#ffffff";
		const labelColors = [CATALOG_POINTERS.label, CATALOG_POINTERS.labelInverse].map((pointer) => resolveOpaqueHex(pointer, resolveAtWrapper)).filter((hex) => hex !== null);
		setColorCache({
			colors: resolvedColors,
			background: backgroundHex,
			comparison: resolveOpaqueHex(CATALOG_POINTERS.comparison, resolveAtWrapper) ?? "#707070",
			labelColors,
			colorAt: createPaletteGenerator(resolvedColors, backgroundHex, labelColors)
		});
	}, []);
	useEffect(() => {
		if (colorCache.colors.length > 0) setIsColorPaletteResolved(true);
	}, [colorCache]);
	const [groupToColorMap, setGroupToColorMap] = useState(() => /* @__PURE__ */ new Map());
	const paletteKey = `${colorCache.colors.join(",")}|${colorCache.background}|${colorCache.labelColors.join(",")}`;
	useEffect(() => {
		setGroupToColorMap(/* @__PURE__ */ new Map());
	}, [paletteKey]);
	const registerChart = useCallback((id, data) => {
		setCharts((prev) => new Map(prev).set(id, data));
	}, []);
	const unregisterChart = useCallback((id) => {
		setCharts((prev) => {
			const newMap = new Map(prev);
			newMap.delete(id);
			return newMap;
		});
	}, []);
	const getChartData = useCallback((id) => {
		return charts.get(id);
	}, [charts]);
	const resolveColor = useCallback(({ group, index, overrideColor }) => {
		if (overrideColor) return normalizeColorToHex(overrideColor, wrapperRef.current, resolveCssVariable);
		if (group) {
			const existing = groupToColorMap.get(group);
			if (existing) return existing;
			const assignedCount = groupToColorMap.size;
			const color = colorCache.colorAt(assignedCount);
			groupToColorMap.set(group, color);
			return color;
		}
		return colorCache.colorAt(index);
	}, [colorCache, groupToColorMap]);
	const getElementStyles = useCallback(({ data, index, overrideColor, legendShape }) => {
		const isSeriesData = data && typeof data === "object" && "data" in data;
		const isPointPercentageData = data && typeof data === "object" && "value" in data && typeof data.value === "number" && !("data" in data);
		return {
			color: resolveColor({
				group: data?.group,
				index,
				overrideColor: overrideColor || isSeriesData && data?.options?.stroke || isPointPercentageData && data?.color
			}),
			lineStyles: isSeriesData ? getSeriesLineStyles(data, index, providerTheme) : {},
			barStyles: isSeriesData ? getSeriesBarStyles(data, index, providerTheme) : {},
			glyph: providerTheme.glyphs?.[index],
			shapeStyles: isSeriesData ? getItemShapeStyles(data, index, providerTheme, legendShape) : {}
		};
	}, [providerTheme, resolveColor]);
	const updateHiddenSeries = useCallback((chartId, update) => {
		setHiddenSeries((prev) => {
			const current = prev.get(chartId);
			const next = update(new Set(current ?? []));
			if (!current && next.size === 0) return prev;
			if (current && current.size === next.size && [...next].every((label) => current.has(label))) return prev;
			const newMap = new Map(prev);
			if (next.size === 0) newMap.delete(chartId);
			else newMap.set(chartId, next);
			return newMap;
		});
	}, []);
	const toggleSeriesVisibility = useCallback((chartId, seriesLabel) => {
		updateHiddenSeries(chartId, (current) => {
			if (current.has(seriesLabel)) current.delete(seriesLabel);
			else current.add(seriesLabel);
			return current;
		});
	}, [updateHiddenSeries]);
	const setSeriesVisibility = useCallback((chartId, seriesLabel, visible) => {
		updateHiddenSeries(chartId, (current) => {
			if (visible) current.delete(seriesLabel);
			else current.add(seriesLabel);
			return current;
		});
	}, [updateHiddenSeries]);
	const setChartHiddenSeries = useCallback((chartId, seriesLabels) => {
		updateHiddenSeries(chartId, () => new Set(seriesLabels));
	}, [updateHiddenSeries]);
	const hasSeededChart = useCallback((chartId) => seededCharts.current.has(chartId), []);
	const seedChartHiddenSeries = useCallback((chartId, seriesLabels) => {
		if (seededCharts.current.has(chartId)) return;
		seededCharts.current.add(chartId);
		setChartHiddenSeries(chartId, seriesLabels);
	}, [setChartHiddenSeries]);
	const isSeriesVisible = useCallback((chartId, seriesLabel) => {
		const chartHidden = hiddenSeries.get(chartId);
		return !chartHidden || !chartHidden.has(seriesLabel);
	}, [hiddenSeries]);
	const getHiddenSeries = useCallback((chartId) => {
		const set = hiddenSeries.get(chartId);
		return set ? new Set(set) : /* @__PURE__ */ new Set();
	}, [hiddenSeries]);
	const formatting = useMemo(() => sanitizeFormatting({
		locale,
		timeZone
	}), [locale, timeZone]);
	const value = useMemo(() => ({
		charts,
		registerChart,
		unregisterChart,
		getChartData,
		theme: providerTheme,
		formatting,
		getElementStyles,
		backgroundColor: colorCache.background,
		comparisonColor: colorCache.comparison,
		toggleSeriesVisibility,
		setSeriesVisibility,
		setChartHiddenSeries,
		seedChartHiddenSeries,
		hasSeededChart,
		isSeriesVisible,
		getHiddenSeries,
		isColorPaletteResolved
	}), [
		charts,
		registerChart,
		unregisterChart,
		getChartData,
		providerTheme,
		formatting,
		getElementStyles,
		colorCache.background,
		colorCache.comparison,
		toggleSeriesVisibility,
		setSeriesVisibility,
		setChartHiddenSeries,
		seedChartHiddenSeries,
		hasSeededChart,
		isSeriesVisible,
		getHiddenSeries,
		isColorPaletteResolved
	]);
	return /* @__PURE__ */ jsx(GlobalChartsContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			ref: setWrapperNode,
			className: CHART_SCOPE_CLASS,
			style: { display: "contents" },
			children: /* @__PURE__ */ jsx(ChartScopeContext.Provider, {
				value: scopeNode,
				children
			})
		})
	});
};
export { GlobalChartsContext, GlobalChartsProvider };

//# sourceMappingURL=global-charts-provider.js.map