let react = require("react");
;/* empty css                              */
const require_chart_scope_class = require("../../styles/chart-scope-class.cjs");
const require_resolve_css_var = require("../../utils/resolve-css-var.cjs");
const require_get_styles = require("../../utils/get-styles.cjs");
const require_color_utils = require("../../utils/color-utils.cjs");
const require_merge_themes = require("../../utils/merge-themes.cjs");
const require_date_formatting = require("../../utils/date-formatting.cjs");
const require_chart_scope_context = require("../chart-scope/chart-scope-context.cjs");
const require_catalog_pointers = require("./private/catalog-pointers.cjs");
const require_palette_generator = require("./private/palette-generator.cjs");
const require_resolve_opaque_hex = require("./private/resolve-opaque-hex.cjs");
const require_series_palette = require("./private/series-palette.cjs");
const require_themes = require("./themes.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/providers/chart-context/global-charts-provider.tsx
const PLACEHOLDER_LABEL_COLORS = [require_catalog_pointers.LABEL_FALLBACK, require_catalog_pointers.LABEL_INVERSE_FALLBACK];
const GlobalChartsContext = (0, react.createContext)(null);
const GlobalChartsProvider = ({ children, theme, locale, timeZone }) => {
	const [charts, setCharts] = (0, react.useState)(() => /* @__PURE__ */ new Map());
	const [hiddenSeries, setHiddenSeries] = (0, react.useState)(() => /* @__PURE__ */ new Map());
	const seededCharts = (0, react.useRef)(/* @__PURE__ */ new Set());
	const wrapperRef = (0, react.useRef)(null);
	const [scopeNode, setScopeNode] = (0, react.useState)(null);
	const setWrapperNode = (0, react.useCallback)((node) => {
		wrapperRef.current = node;
		setScopeNode(node);
	}, []);
	const providerTheme = (0, react.useMemo)(() => theme ? require_merge_themes.mergeThemes(require_themes.defaultTheme, theme) : require_themes.defaultTheme, [theme]);
	const [colorCache, setColorCache] = (0, react.useState)(() => ({
		colors: [],
		background: require_catalog_pointers.BACKGROUND_FALLBACK,
		comparison: require_catalog_pointers.COMPARISON_FALLBACK,
		labelColors: PLACEHOLDER_LABEL_COLORS,
		colorAt: require_palette_generator.createPaletteGenerator([require_series_palette.SERIES_SLOT_1_FALLBACK], require_catalog_pointers.BACKGROUND_FALLBACK, PLACEHOLDER_LABEL_COLORS)
	}));
	const [isColorPaletteResolved, setIsColorPaletteResolved] = (0, react.useState)(false);
	(0, react.useLayoutEffect)(() => {
		setIsColorPaletteResolved(false);
		const resolvedColors = [];
		for (const color of require_series_palette.SERIES_PALETTE_POINTERS) {
			const normalizedColor = require_color_utils.normalizeColorToHex(color, wrapperRef.current, require_resolve_css_var.resolveCssVariable);
			if (require_color_utils.isValidHexColor(normalizedColor)) resolvedColors.push(normalizedColor);
		}
		const resolveAtWrapper = require_resolve_css_var.createCssVariableResolver(wrapperRef.current);
		const backgroundHex = require_resolve_opaque_hex.resolveOpaqueHex(require_catalog_pointers.CATALOG_POINTERS.background, resolveAtWrapper) ?? "#ffffff";
		const labelColors = [require_catalog_pointers.CATALOG_POINTERS.label, require_catalog_pointers.CATALOG_POINTERS.labelInverse].map((pointer) => require_resolve_opaque_hex.resolveOpaqueHex(pointer, resolveAtWrapper)).filter((hex) => hex !== null);
		setColorCache({
			colors: resolvedColors,
			background: backgroundHex,
			comparison: require_resolve_opaque_hex.resolveOpaqueHex(require_catalog_pointers.CATALOG_POINTERS.comparison, resolveAtWrapper) ?? "#707070",
			labelColors,
			colorAt: require_palette_generator.createPaletteGenerator(resolvedColors, backgroundHex, labelColors)
		});
	}, []);
	(0, react.useEffect)(() => {
		if (colorCache.colors.length > 0) setIsColorPaletteResolved(true);
	}, [colorCache]);
	const [groupToColorMap, setGroupToColorMap] = (0, react.useState)(() => /* @__PURE__ */ new Map());
	const paletteKey = `${colorCache.colors.join(",")}|${colorCache.background}|${colorCache.labelColors.join(",")}`;
	(0, react.useEffect)(() => {
		setGroupToColorMap(/* @__PURE__ */ new Map());
	}, [paletteKey]);
	const registerChart = (0, react.useCallback)((id, data) => {
		setCharts((prev) => new Map(prev).set(id, data));
	}, []);
	const unregisterChart = (0, react.useCallback)((id) => {
		setCharts((prev) => {
			const newMap = new Map(prev);
			newMap.delete(id);
			return newMap;
		});
	}, []);
	const getChartData = (0, react.useCallback)((id) => {
		return charts.get(id);
	}, [charts]);
	const resolveColor = (0, react.useCallback)(({ group, index, overrideColor }) => {
		if (overrideColor) return require_color_utils.normalizeColorToHex(overrideColor, wrapperRef.current, require_resolve_css_var.resolveCssVariable);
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
	const getElementStyles = (0, react.useCallback)(({ data, index, overrideColor, legendShape }) => {
		const isSeriesData = data && typeof data === "object" && "data" in data;
		const isPointPercentageData = data && typeof data === "object" && "value" in data && typeof data.value === "number" && !("data" in data);
		return {
			color: resolveColor({
				group: data?.group,
				index,
				overrideColor: overrideColor || isSeriesData && data?.options?.stroke || isPointPercentageData && data?.color
			}),
			lineStyles: isSeriesData ? require_get_styles.getSeriesLineStyles(data, index, providerTheme) : {},
			barStyles: isSeriesData ? require_get_styles.getSeriesBarStyles(data, index, providerTheme) : {},
			glyph: providerTheme.glyphs?.[index],
			shapeStyles: isSeriesData ? require_get_styles.getItemShapeStyles(data, index, providerTheme, legendShape) : {}
		};
	}, [providerTheme, resolveColor]);
	const updateHiddenSeries = (0, react.useCallback)((chartId, update) => {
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
	const toggleSeriesVisibility = (0, react.useCallback)((chartId, seriesLabel) => {
		updateHiddenSeries(chartId, (current) => {
			if (current.has(seriesLabel)) current.delete(seriesLabel);
			else current.add(seriesLabel);
			return current;
		});
	}, [updateHiddenSeries]);
	const setSeriesVisibility = (0, react.useCallback)((chartId, seriesLabel, visible) => {
		updateHiddenSeries(chartId, (current) => {
			if (visible) current.delete(seriesLabel);
			else current.add(seriesLabel);
			return current;
		});
	}, [updateHiddenSeries]);
	const setChartHiddenSeries = (0, react.useCallback)((chartId, seriesLabels) => {
		updateHiddenSeries(chartId, () => new Set(seriesLabels));
	}, [updateHiddenSeries]);
	const hasSeededChart = (0, react.useCallback)((chartId) => seededCharts.current.has(chartId), []);
	const seedChartHiddenSeries = (0, react.useCallback)((chartId, seriesLabels) => {
		if (seededCharts.current.has(chartId)) return;
		seededCharts.current.add(chartId);
		setChartHiddenSeries(chartId, seriesLabels);
	}, [setChartHiddenSeries]);
	const isSeriesVisible = (0, react.useCallback)((chartId, seriesLabel) => {
		const chartHidden = hiddenSeries.get(chartId);
		return !chartHidden || !chartHidden.has(seriesLabel);
	}, [hiddenSeries]);
	const getHiddenSeries = (0, react.useCallback)((chartId) => {
		const set = hiddenSeries.get(chartId);
		return set ? new Set(set) : /* @__PURE__ */ new Set();
	}, [hiddenSeries]);
	const formatting = (0, react.useMemo)(() => require_date_formatting.sanitizeFormatting({
		locale,
		timeZone
	}), [locale, timeZone]);
	const value = (0, react.useMemo)(() => ({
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
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GlobalChartsContext.Provider, {
		value,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			ref: setWrapperNode,
			className: require_chart_scope_class.CHART_SCOPE_CLASS,
			style: { display: "contents" },
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_scope_context.ChartScopeContext.Provider, {
				value: scopeNode,
				children
			})
		})
	});
};
exports.GlobalChartsContext = GlobalChartsContext;
exports.GlobalChartsProvider = GlobalChartsProvider;

//# sourceMappingURL=global-charts-provider.cjs.map