import { DataContext, TooltipContext } from "@visx/xychart";
import { useCallback, useContext, useState } from "react";
import { createPortal } from "react-dom";
import { TooltipBox } from "../tooltip-box.js";
import { atNearestDate } from "./at-nearest-date.js";
import { BoundedTooltip } from "./bounded-tooltip.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// src/components/tooltip/private/xy-chart-tooltip-overlay.tsx
const CROSSHAIR_STROKE_WIDTH = 1.5;
const CROSSHAIR_PAINT_PROPERTIES = /* @__PURE__ */ new Set([
	"stroke",
	"strokeWidth",
	"strokeOpacity",
	"strokeDasharray",
	"strokeLinecap",
	"opacity"
]);
const crosshairPaintProps = (props = {}) => {
	const pickPaint = (value) => Object.fromEntries(Object.entries(value).filter(([key]) => CROSSHAIR_PAINT_PROPERTIES.has(key)));
	return {
		...pickPaint(props),
		...props.className === void 0 ? {} : { className: props.className },
		...props.style === void 0 ? {} : { style: pickPaint(props.style) }
	};
};
const DEFAULT_GLYPH_RADIUS = 4;
const FALLBACK_COLOR = "#222";
const PORTAL_OPTIONS = /* @__PURE__ */ new Set([
	"scroll",
	"debounce",
	"resizeObserverPolyfill"
]);
const isValidNumber = (value) => typeof value === "number" && Number.isFinite(value);
const scaleBandwidth = (scale) => {
	const bandwidth = scale?.bandwidth;
	return typeof bandwidth === "function" ? Number(bandwidth()) : 0;
};
const DefaultGlyph = ({ x, y, size, color, glyphStyle, seriesKey }) => {
	const { theme } = useContext(DataContext) || {};
	return /* @__PURE__ */ jsx("circle", {
		cx: x,
		cy: y,
		r: size,
		fill: color,
		stroke: theme?.backgroundColor,
		strokeWidth: CROSSHAIR_STROKE_WIDTH,
		paintOrder: "fill",
		...glyphStyle
	});
};
const defaultRenderGlyph = ({ key, ...props }) => /* @__PURE__ */ jsx(DefaultGlyph, {
	seriesKey: key,
	...props
}, key);
const XyChartTooltipContent = ({ tooltipContext, container, renderTooltip, renderGlyph = defaultRenderGlyph, glyphStyle, snapTooltipToDatumX = false, snapTooltipToDatumY = false, showVerticalCrosshair = false, showHorizontalCrosshair = false, showDatumGlyph = false, showSeriesGlyphs = false, verticalCrosshairStyle, horizontalCrosshairStyle, detectBounds = true, tooltipPlacement = "auto", tooltipAnchorTop, zIndex = 3, style, ...rest }) => {
	const tooltipProps = Object.fromEntries(Object.entries(rest).filter(([key]) => !PORTAL_OPTIONS.has(key)));
	const { colorScale, theme, innerHeight = 0, innerWidth = 0, margin, xScale, yScale, dataRegistry } = useContext(DataContext) || {};
	const tooltipContent = renderTooltip ? renderTooltip({
		...tooltipContext,
		colorScale
	}) : null;
	if (tooltipContent == null) return null;
	const scaleX = xScale;
	const scaleY = yScale;
	const getDatumLeftTop = (key, datum) => {
		const entry = dataRegistry?.get(key);
		return {
			left: scaleX && entry?.xAccessor ? Number(scaleX(entry.xAccessor(datum))) + scaleBandwidth(xScale) / 2 : void 0,
			top: scaleY && entry?.yAccessor ? Number(scaleY(entry.yAccessor(datum))) + scaleBandwidth(yScale) / 2 : void 0
		};
	};
	const nearestDatum = tooltipContext.tooltipData?.nearestDatum;
	let { tooltipLeft, tooltipTop } = tooltipContext;
	if (nearestDatum && (snapTooltipToDatumX || snapTooltipToDatumY || tooltipPlacement === "below-axis")) {
		const { left, top } = getDatumLeftTop(nearestDatum.key, nearestDatum.datum);
		if ((snapTooltipToDatumX || tooltipPlacement === "below-axis") && isValidNumber(left)) tooltipLeft = left;
		if (snapTooltipToDatumY && isValidNumber(top)) tooltipTop = top;
	}
	const glyphs = [];
	if (showDatumGlyph || showSeriesGlyphs) {
		const size = Number(glyphStyle?.radius ?? DEFAULT_GLYPH_RADIUS);
		const labelColor = theme?.htmlLabel?.color ?? FALLBACK_COLOR;
		const fallbackColor = showSeriesGlyphs ? labelColor : theme?.gridStyles?.stroke ?? labelColor;
		let entries = [];
		if (showSeriesGlyphs) entries = Object.values(tooltipContext.tooltipData?.datumByKey ?? {});
		else if (nearestDatum) entries = [nearestDatum];
		for (const { key, datum, index } of entries) {
			const { left, top } = getDatumLeftTop(key, datum);
			if (!isValidNumber(left) || !isValidNumber(top)) continue;
			glyphs.push(/* @__PURE__ */ jsx("g", {
				className: "visx-tooltip-glyph",
				transform: `translate(${left}, ${top})`,
				children: renderGlyph({
					key,
					color: colorScale?.(key) ?? fallbackColor,
					datum,
					index,
					size,
					x: 0,
					y: 0,
					glyphStyle,
					isNearestDatum: nearestDatum?.key === key
				})
			}, key));
		}
	}
	const crosshairStroke = theme?.gridStyles?.stroke ?? theme?.htmlLabel?.color ?? FALLBACK_COLOR;
	const marginTop = margin?.top ?? 0;
	const marginLeft = margin?.left ?? 0;
	const boxStyle = {
		zIndex,
		...style
	};
	const { offsetLeft = 10, offsetTop = 10, unstyled, className, ...boxProps } = tooltipProps;
	const anchorTop = tooltipPlacement === "below-axis" ? marginTop + innerHeight + (margin?.bottom ?? 0) : tooltipAnchorTop ?? tooltipTop;
	const box = detectBounds || tooltipPlacement !== "auto" ? /* @__PURE__ */ jsx(BoundedTooltip, {
		left: tooltipLeft,
		top: anchorTop,
		offsetLeft,
		offsetTop,
		unstyled,
		className,
		style: boxStyle,
		...boxProps,
		...tooltipPlacement !== "auto" && { placement: tooltipPlacement },
		children: tooltipContent
	}) : /* @__PURE__ */ jsx(TooltipBox, {
		role: "presentation",
		unstyled,
		className,
		style: {
			position: "absolute",
			left: (tooltipLeft ?? 0) + offsetLeft,
			top: (anchorTop ?? 0) + offsetTop,
			...!unstyled && boxStyle
		},
		...boxProps,
		children: tooltipContent
	});
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("g", {
		className: "visx-tooltip-overlay",
		pointerEvents: "none",
		children: [
			showVerticalCrosshair && isValidNumber(tooltipLeft) && /* @__PURE__ */ jsx("line", {
				className: "visx-crosshair visx-crosshair-vertical",
				stroke: crosshairStroke,
				strokeWidth: CROSSHAIR_STROKE_WIDTH,
				...crosshairPaintProps(verticalCrosshairStyle),
				x1: tooltipLeft,
				x2: tooltipLeft,
				y1: marginTop,
				y2: marginTop + innerHeight
			}),
			showHorizontalCrosshair && isValidNumber(tooltipTop) && /* @__PURE__ */ jsx("line", {
				className: "visx-crosshair visx-crosshair-horizontal",
				stroke: crosshairStroke,
				strokeWidth: CROSSHAIR_STROKE_WIDTH,
				...crosshairPaintProps(horizontalCrosshairStyle),
				x1: marginLeft,
				x2: marginLeft + innerWidth,
				y1: tooltipTop,
				y2: tooltipTop
			}),
			glyphs
		]
	}), container && createPortal(box, container)] });
};
/**
* In-tree replacement for `@visx/xychart`'s `Tooltip`.
*
* visx renders its tooltip box, glyphs and crosshairs through portals appended
* to `document.body`. That puts them in the page's root stacking context, where
* they paint above every sticky or fixed element that lives inside a nested
* stacking context, and no z-index on that element can change the order. This
* component draws the glyphs and crosshairs straight into the chart SVG and
* renders the tooltip box into the SVG's parent element, so all of them stack
* as ordinary descendants of the chart.
*
* Render it as a child of `XYChart`. The element wrapping that `XYChart` must
* be `position: relative` with the SVG at its origin, and a stacking context:
* the box is placed with the SVG-local coordinates visx reports, and its
* `zIndex` only orders it within that wrapper. The box flips and clamps to
* stay inside the nearest ancestor that clips its overflow (or the viewport),
* so it may extend past the chart wrapper but is never cut off unless that
* ancestor is smaller than the box itself. Below-axis placement pins it
* beneath the x-axis and applies horizontal bounds only.
*
* @param props - visx's `Tooltip` options. `scroll`, `debounce` and `resizeObserverPolyfill` are accepted and ignored.
* @return An anchor in the SVG, plus the overlay and the tooltip box while the tooltip is open.
*/
const XyChartTooltipOverlay = (props) => {
	const tooltipContext = useContext(TooltipContext);
	const dataRegistry = useContext(DataContext)?.dataRegistry;
	const [container, setContainer] = useState(null);
	const anchorRef = useCallback((node) => {
		setContainer(node?.ownerSVGElement?.parentElement ?? null);
	}, []);
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("g", { ref: anchorRef }), tooltipContext?.tooltipOpen && /* @__PURE__ */ jsx(XyChartTooltipContent, {
		...props,
		tooltipContext: {
			...tooltipContext,
			tooltipData: atNearestDate(tooltipContext.tooltipData, dataRegistry)
		},
		container
	})] });
};
export { XyChartTooltipOverlay };

//# sourceMappingURL=xy-chart-tooltip-overlay.js.map