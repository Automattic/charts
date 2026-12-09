let _visx_xychart = require("@visx/xychart");
let _wordpress_i18n = require("@wordpress/i18n");
let _wordpress_ui = require("@wordpress/ui");
let react = require("react");
const require_x_zoom_module = require("./x-zoom.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/private/x-zoom/x-zoom.tsx
const MIN_DRAG_PIXELS = 6;
/**
* Drag-to-zoom state + pointer handlers for an XY chart. Designed to be
* embedded in a chart parent: the parent owns the result, spreads the
* `domain` into its `xScale.domain` config, and renders the selection
* rect and reset button this returns.
*
* The X scale `.invert()` is read lazily from the chart's existing
* `internalChartRef.getScales()` at commit time, so no DataContext access
* is required from the parent.
*
* @param params                            - Hook params.
* @param params.enabled                    - When false, the hook becomes a passthrough.
* @param params.chartRef                   - Chart's internal scales ref.
* @param params.userHandlers               - User-supplied pointer handlers to chain.
* @param params.userHandlers.onPointerDown - Forwarded user pointerdown handler.
* @param params.userHandlers.onPointerMove - Forwarded user pointermove handler.
* @param params.userHandlers.onPointerUp   - Forwarded user pointerup handler.
* @return An object with `domain`, `drag`, `reset`, and chained `handlers`.
*/
function useXZoom({ enabled, chartRef, userHandlers }) {
	const [domain, setDomain] = (0, react.useState)(null);
	const [drag, setDrag] = (0, react.useState)(null);
	const reset = (0, react.useCallback)(() => setDomain(null), []);
	const onPointerDown = (0, react.useCallback)((params) => {
		userHandlers?.onPointerDown?.(params);
		if (!enabled || !params.svgPoint) return;
		setDrag({
			a: params.svgPoint.x,
			b: params.svgPoint.x
		});
	}, [enabled, userHandlers]);
	const onPointerMove = (0, react.useCallback)((params) => {
		userHandlers?.onPointerMove?.(params);
		if (!enabled || !params.svgPoint) return;
		setDrag((current) => current ? {
			a: current.a,
			b: params.svgPoint.x
		} : current);
	}, [enabled, userHandlers]);
	const onPointerUp = (0, react.useCallback)((params) => {
		userHandlers?.onPointerUp?.(params);
		if (!enabled) return;
		const finalDrag = drag;
		setDrag(null);
		if (!finalDrag) return;
		const lo = Math.min(finalDrag.a, finalDrag.b);
		const hi = Math.max(finalDrag.a, finalDrag.b);
		if (hi - lo < MIN_DRAG_PIXELS) return;
		const xScale = chartRef.current?.getScales()?.xScale;
		if (!xScale || typeof xScale.invert !== "function") return;
		setDomain([xScale.invert(lo), xScale.invert(hi)]);
	}, [
		enabled,
		drag,
		chartRef,
		userHandlers
	]);
	return (0, react.useMemo)(() => ({
		domain,
		drag,
		reset,
		handlers: {
			onPointerDown,
			onPointerMove,
			onPointerUp
		}
	}), [
		domain,
		drag,
		reset,
		onPointerDown,
		onPointerMove,
		onPointerUp
	]);
}
/**
* Live selection rectangle drawn inside `<XYChart>` while the user is
* dragging. Reads plot dimensions from visx's `DataContext`.
*
* @param props      - Props.
* @param props.drag - Current drag, or null when idle.
* @return JSX or null.
*/
function ZoomSelectionRect({ drag }) {
	const { margin, innerHeight } = (0, react.useContext)(_visx_xychart.DataContext);
	if (!drag || drag.a === drag.b) return null;
	const x = Math.min(drag.a, drag.b);
	const w = Math.abs(drag.b - drag.a);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
		className: require_x_zoom_module["x-zoom__selection"],
		x,
		y: margin?.top ?? 0,
		width: w,
		height: innerHeight ?? 0
	});
}
/**
* Wraps a chart's series in a group that is clipped to the inner plot rectangle
* while `active`. Reads the plot geometry from visx's `DataContext` (the same
* source as `ZoomSelectionRect`), so the host charts don't compute any margins.
* The group is always rendered (only its `clip-path` toggles) so toggling zoom
* never remounts or re-animates the series.
*
* @param props          - Props.
* @param props.active   - Whether to clip (e.g. `zoomable`, or `zoomable && zoomed`).
* @param props.chartId  - Chart id; used to build a unique clip-path id.
* @param props.children - The series to clip.
* @return JSX element.
*/
function ZoomClip({ active, chartId, children }) {
	const { margin, innerWidth, innerHeight } = (0, react.useContext)(_visx_xychart.DataContext);
	const id = `chart-zoom-clip-${String(chartId ?? "").replace(/[^A-Za-z0-9_-]/g, "")}`;
	const clip = active && (innerWidth ?? 0) > 0 && (innerHeight ?? 0) > 0;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [clip && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("clipPath", {
		id,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
			x: margin?.left ?? 0,
			y: margin?.top ?? 0,
			width: innerWidth,
			height: innerHeight
		})
	}) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", {
		clipPath: clip ? `url(#${id})` : void 0,
		children
	})] });
}
/**
* Visible icon-only reset control rendered as an HTML overlay on top of the
* chart container, using the WPDS `IconButton`. The host should wrap its SVG in
* a `position: relative` container so the button anchors correctly.
*
* @param props         - Props.
* @param props.onClick - Click handler. Typically the `reset` from `useXZoom`.
* @return JSX element.
*/
function ZoomResetButton({ onClick }) {
	const stopActivationKeys = (0, react.useCallback)((event) => {
		if (event.key === "Enter" || event.key === " ") event.stopPropagation();
	}, []);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.IconButton, {
		className: require_x_zoom_module["x-zoom__reset"],
		onKeyDown: stopActivationKeys,
		label: (0, _wordpress_i18n.__)("Reset zoom", "jetpack-charts"),
		variant: "outline",
		tone: "neutral",
		size: "small",
		onClick,
		icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "2",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			"aria-hidden": "true",
			focusable: "false",
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
				transform: "translate(2.4 2.4) scale(0.8)",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "10",
						cy: "10",
						r: "6"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
						x1: "15",
						y1: "15",
						x2: "20",
						y2: "20"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
						x1: "7",
						y1: "10",
						x2: "13",
						y2: "10"
					})
				]
			})
		})
	});
}
exports.ZoomClip = ZoomClip;
exports.ZoomResetButton = ZoomResetButton;
exports.ZoomSelectionRect = ZoomSelectionRect;
exports.useXZoom = useXZoom;

//# sourceMappingURL=x-zoom.cjs.map