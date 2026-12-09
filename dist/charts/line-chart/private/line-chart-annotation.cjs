const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let _visx_annotation = require("@visx/annotation");
let _visx_xychart = require("@visx/xychart");
let deepmerge = require("deepmerge");
let react = require("react");
const require_use_global_charts_theme = require("../../../providers/chart-context/hooks/use-global-charts-theme.cjs");
const require_catalog_pointers = require("../../../providers/chart-context/private/catalog-pointers.cjs");
const require_is_safari = require("../../../utils/is-safari.cjs");
const require_line_chart_annotation_label_popover = require("./line-chart-annotation-label-popover.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
deepmerge = require_runtime.__toESM(deepmerge, 1);
// src/charts/line-chart/private/line-chart-annotation.tsx
const ANNOTATION_MAX_WIDTH = 125;
const ANNOTATION_INIT_HEIGHT = 100;
const getLabelPosition = ({ subjectType, x, xMax, y, yMin, yMax, maxWidth, height }) => {
	const annotationMaxWidth = maxWidth ?? ANNOTATION_MAX_WIDTH;
	const annotationHeight = height ?? ANNOTATION_INIT_HEIGHT;
	let dx = 15;
	let dy = 15;
	let isFlippedHorizontally = false;
	let isFlippedVertically = false;
	if (subjectType === "line-horizontal") {
		dx = 0;
		dy = 20;
	}
	if (subjectType === "line-vertical") {
		dx = 20;
		dy = 0;
	}
	if (x + dx + annotationMaxWidth > xMax) {
		isFlippedHorizontally = true;
		if (subjectType === "circle") dx = -dx;
		else if (subjectType === "line-vertical") dx = -20;
	}
	if (subjectType === "circle") {
		if (y + dy + annotationHeight > yMin) {
			isFlippedVertically = true;
			dy = -Math.abs(dy);
		}
	} else if (y - annotationHeight < yMax) {
		if (subjectType === "line-horizontal") {
			isFlippedVertically = true;
			dy = Math.abs(dy);
		} else if (subjectType === "line-vertical") isFlippedVertically = true;
	} else if (y + annotationHeight > yMin) {
		if (subjectType === "line-horizontal") {
			isFlippedVertically = true;
			dy = -Math.abs(dy);
		} else if (subjectType === "line-vertical") isFlippedVertically = true;
	}
	return {
		dx,
		dy,
		isFlippedHorizontally,
		isFlippedVertically
	};
};
const getHorizontalAnchor = (subjectType, isFlippedHorizontally) => {
	if (subjectType === "line-horizontal") return isFlippedHorizontally ? "end" : "start";
};
const getVerticalAnchor = (subjectType, isFlippedVertically, y, yMax, height) => {
	if (subjectType === "line-vertical") {
		if (isFlippedVertically) return y - height < yMax ? "start" : "end";
		return "start";
	}
};
const LineChartAnnotation = ({ datum, title, subtitle, subjectType = "circle", styles: datumStyles, testId, renderLabel, renderLabelPopover }) => {
	const providerTheme = require_use_global_charts_theme.useGlobalChartsTheme();
	const { xScale, yScale } = (0, react.useContext)(_visx_xychart.DataContext) || {};
	const labelRef = (0, react.useRef)(null);
	const [height, setHeight] = (0, react.useState)(null);
	const styles = (0, react.useMemo)(() => deepmerge.default.all([
		require_catalog_pointers.ANNOTATION_POINTERS,
		providerTheme.annotationStyles ?? {},
		datumStyles ?? {}
	]), [providerTheme.annotationStyles, datumStyles]);
	(0, react.useEffect)(() => {
		if (labelRef.current?.getBBox) {
			const bbox = labelRef.current.getBBox();
			setHeight(bbox.height);
		}
	}, []);
	const positionData = (0, react.useMemo)(() => {
		if (!datum || !datum.date || datum.value == null || !xScale || !yScale) return null;
		const x = xScale(datum.date);
		const y = yScale(datum.value);
		if (typeof x !== "number" || typeof y !== "number") return null;
		const [yMin, yMax] = yScale.range().map(Number);
		const [xMin, xMax] = xScale.range().map(Number);
		if (renderLabel) return {
			x,
			dx: 0,
			y,
			dy: 0,
			yMin,
			yMax,
			xMin,
			xMax,
			isFlippedHorizontally: false,
			isFlippedVertically: false
		};
		return {
			x,
			y,
			yMin,
			yMax,
			xMin,
			xMax,
			...getLabelPosition({
				subjectType,
				x,
				xMax,
				y,
				yMin,
				yMax,
				maxWidth: styles?.label?.maxWidth,
				height
			})
		};
	}, [
		datum,
		xScale,
		yScale,
		subjectType,
		styles?.label?.maxWidth,
		height,
		renderLabel
	]);
	if (!positionData) return null;
	const { x, y, yMin, yMax, xMin, xMax, dx, dy, isFlippedHorizontally, isFlippedVertically } = positionData;
	const getLabelY = () => {
		const labelY = styles?.label?.y;
		if (labelY === "start") return yMax;
		if (labelY === "end") return yMin;
		return labelY;
	};
	const getLabelX = () => {
		const labelX = styles?.label?.x;
		if (labelX === "start") return xMin;
		if (labelX === "end") return xMax;
		return labelX;
	};
	const labelPosition = {
		x: getLabelX(),
		y: getLabelY()
	};
	const getSafariHTMLLabelPosition = () => {
		const labelWidth = 44;
		const labelHeight = 44;
		return require_is_safari.isSafari() ? {
			transform: `translate(${x + (dx || 0) + (typeof labelPosition.x === "number" ? labelPosition.x - x : 0) - labelWidth}px, ${y + (dy || 0) + (typeof labelPosition.y === "number" ? labelPosition.y - y : 0) - labelHeight}px)`,
			width: labelWidth,
			height: labelHeight
		} : void 0;
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_visx_annotation.Annotation, {
		x,
		y,
		dx,
		dy,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_annotation.Connector, { ...styles?.connector }),
			subjectType === "circle" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_annotation.CircleSubject, { ...styles?.circleSubject }),
			subjectType === "line-vertical" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_annotation.LineSubject, {
				min: yMax,
				max: yMin,
				...styles?.lineSubject,
				orientation: "vertical"
			}),
			subjectType === "line-horizontal" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_annotation.LineSubject, {
				min: xMin,
				max: xMax,
				...styles?.lineSubject,
				orientation: "horizontal"
			}),
			renderLabel ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_annotation.HtmlLabel, {
				...styles?.label,
				...labelPosition,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: getSafariHTMLLabelPosition(),
					children: renderLabelPopover ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_line_chart_annotation_label_popover, {
						title,
						subtitle,
						renderLabel,
						renderLabelPopover
					}) : renderLabel({
						title,
						subtitle
					})
				})
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", {
				ref: labelRef,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_annotation.Label, {
					title,
					subtitle,
					...styles?.label,
					...labelPosition,
					horizontalAnchor: getHorizontalAnchor(subjectType, isFlippedHorizontally),
					verticalAnchor: getVerticalAnchor(subjectType, isFlippedVertically, y, yMax, height ?? ANNOTATION_INIT_HEIGHT)
				})
			})
		]
	}) });
};
exports.default = LineChartAnnotation;
exports.getLabelPosition = getLabelPosition;

//# sourceMappingURL=line-chart-annotation.cjs.map