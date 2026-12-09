let _visx_scale = require("@visx/scale");
let react = require("react");
const require_get_edge_tick_widths = require("../utils/get-edge-tick-widths.cjs");
const require_get_longest_tick_width = require("../utils/get-longest-tick-width.cjs");
const require_resolve_font_size = require("../utils/resolve-font-size.cjs");
// src/hooks/use-chart-margin.tsx
/**
* Base top margin used when no dynamic adjustments are necessary.
*/
const DEFAULT_MARGIN_TOP = 10;
/**
* Base right margin used when no dynamic adjustments are necessary.
*/
const DEFAULT_MARGIN_RIGHT = 20;
/**
* Base bottom margin used for charts with a bottom X-axis.
* This is large enough for typical font sizes and will be increased
* dynamically when tick labels require more space.
*/
const DEFAULT_MARGIN_BOTTOM = 20;
/**
* Base left margin used when no dynamic adjustments are necessary.
*/
const DEFAULT_MARGIN_LEFT = 20;
/**
* Bottom margin when no X-axis sits below the chart, because it is on top or hidden.
* We only need a small buffer below the chart in that case.
*/
const DEFAULT_BOTTOM_WITHOUT_X_AXIS = 10;
/**
* Fallback font size used when we cannot derive a font size
* from the theme or axis styles for X-axis tick labels.
*/
const DEFAULT_FONT_SIZE = 12;
/**
* Fallback tick length used when tickLength is not provided
* by the theme for either axis.
*/
const DEFAULT_TICK_LENGTH = 8;
/**
* Fallback width used for Y-axis tick labels when we cannot
* measure them via getLongestTickWidth.
*/
const DEFAULT_Y_TICK_WIDTH = 40;
/**
* Copy a label style with its lengths spelled out in px.
*
* `getStringWidth` applies the style through CSSOM. Blink resolves a bare number
* on an SVG `<text>`, but that is its own leniency rather than the CSS rule, and
* `buildChartTheme` hands us bare numbers.
*
* @param style - Raw label style from the theme.
* @return The same style with px-qualified lengths.
*/
const toMeasurableStyle = (style) => {
	if (!style) return style;
	const fontSize = require_resolve_font_size.resolveFontSize(style.fontSize);
	const { letterSpacing } = style;
	return {
		...style,
		...fontSize === void 0 ? {} : { fontSize: `${fontSize}px` },
		...typeof letterSpacing === "number" ? { letterSpacing: `${letterSpacing}px` } : {}
	};
};
const getXAxisLabelMetrics = (theme, orientation) => {
	const xAxisStyles = orientation === "top" ? theme.axisStyles?.x?.top : theme.axisStyles?.x?.bottom;
	return {
		fontSize: require_resolve_font_size.resolveFontSize(xAxisStyles?.axisLabel?.fontSize) || require_resolve_font_size.resolveFontSize(theme.svgLabelSmall?.fontSize) || DEFAULT_FONT_SIZE,
		tickLength: xAxisStyles?.tickLength ?? DEFAULT_TICK_LENGTH,
		tickLabelStyle: toMeasurableStyle(xAxisStyles?.tickLabel)
	};
};
const useChartMargin = (height, options, data, theme, horizontal = false) => {
	const yTicks = (0, react.useMemo)(() => {
		const allDataPoints = data.flatMap((series) => series.data);
		if (horizontal) return allDataPoints.map((d) => d.label || d.date?.getTime());
		if (options.axis?.y?.tickValues?.length) return options.axis.y.tickValues;
		const values = allDataPoints.map((d) => d.value).filter((value) => typeof value === "number" && Number.isFinite(value));
		const minY = values.length ? Math.min(...values) : 0;
		const maxY = values.length ? Math.max(...values) : 1;
		const yScale = (0, _visx_scale.createScale)({
			...options.yScale,
			domain: options.yScale?.domain ?? [minY, maxY],
			range: [height, 0]
		});
		return (0, _visx_scale.getTicks)(yScale, options.axis?.y?.numTicks);
	}, [
		options,
		data,
		height,
		horizontal
	]);
	return (0, react.useMemo)(() => {
		const defaultMargin = {
			top: DEFAULT_MARGIN_TOP,
			right: DEFAULT_MARGIN_RIGHT,
			bottom: DEFAULT_MARGIN_BOTTOM,
			left: DEFAULT_MARGIN_LEFT
		};
		const yAxisOrientation = options.axis?.y?.orientation;
		const yAxisStyles = yAxisOrientation === "right" ? theme.axisStyles.y.right : theme.axisStyles.y.left;
		const yTickWidth = require_get_longest_tick_width.getLongestTickWidth(yTicks, options.axis?.y?.tickFormat, toMeasurableStyle(yAxisStyles.axisLabel));
		const yTickLabelFontSize = require_resolve_font_size.resolveFontSize(yAxisStyles?.tickLabel?.fontSize) || DEFAULT_FONT_SIZE;
		const yMarginValue = (yTickWidth ?? DEFAULT_Y_TICK_WIDTH) + (yAxisStyles?.tickLength ?? 0) + Math.ceil(yTickLabelFontSize * .25);
		if (options.axis?.y?.display !== false) {
			if (yAxisOrientation === "right") defaultMargin.right = yMarginValue;
			else defaultMargin.left = yMarginValue;
		}
		if (options.axis?.x?.display !== false) {
			const xOrientation = options.axis?.x?.orientation === "top" ? "top" : "bottom";
			const { fontSize, tickLength, tickLabelStyle } = getXAxisLabelMetrics(theme, xOrientation);
			const computedXMargin = fontSize + tickLength;
			if (xOrientation === "top") {
				defaultMargin.top = Math.max(defaultMargin.top, computedXMargin);
				defaultMargin.bottom = DEFAULT_BOTTOM_WITHOUT_X_AXIS;
			} else defaultMargin.bottom = Math.max(defaultMargin.bottom, computedXMargin);
			const { first, last } = require_get_edge_tick_widths.getEdgeTickWidths(options.axis?.x?.tickValues ?? [], options.axis?.x?.tickFormat, tickLabelStyle);
			defaultMargin.left = Math.max(defaultMargin.left, Math.ceil(first / 2));
			defaultMargin.right = Math.max(defaultMargin.right, Math.ceil(last / 2));
		} else defaultMargin.bottom = DEFAULT_BOTTOM_WITHOUT_X_AXIS;
		return defaultMargin;
	}, [
		options,
		theme,
		yTicks
	]);
};
exports.useChartMargin = useChartMargin;

//# sourceMappingURL=use-chart-margin.cjs.map