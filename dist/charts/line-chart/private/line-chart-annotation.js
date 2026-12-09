import { Annotation, CircleSubject, Connector, HtmlLabel, Label, LineSubject } from "@visx/annotation";
import { DataContext } from "@visx/xychart";
import deepmerge from "deepmerge";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useGlobalChartsTheme } from "../../../providers/chart-context/hooks/use-global-charts-theme.js";
import { ANNOTATION_POINTERS } from "../../../providers/chart-context/private/catalog-pointers.js";
import { isSafari } from "../../../utils/is-safari.js";
import LineChartAnnotationLabelWithPopover from "./line-chart-annotation-label-popover.js";
import { jsx, jsxs } from "react/jsx-runtime";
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
	const providerTheme = useGlobalChartsTheme();
	const { xScale, yScale } = useContext(DataContext) || {};
	const labelRef = useRef(null);
	const [height, setHeight] = useState(null);
	const styles = useMemo(() => deepmerge.all([
		ANNOTATION_POINTERS,
		providerTheme.annotationStyles ?? {},
		datumStyles ?? {}
	]), [providerTheme.annotationStyles, datumStyles]);
	useEffect(() => {
		if (labelRef.current?.getBBox) {
			const bbox = labelRef.current.getBBox();
			setHeight(bbox.height);
		}
	}, []);
	const positionData = useMemo(() => {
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
		return isSafari() ? {
			transform: `translate(${x + (dx || 0) + (typeof labelPosition.x === "number" ? labelPosition.x - x : 0) - labelWidth}px, ${y + (dy || 0) + (typeof labelPosition.y === "number" ? labelPosition.y - y : 0) - labelHeight}px)`,
			width: labelWidth,
			height: labelHeight
		} : void 0;
	};
	return /* @__PURE__ */ jsx("g", { children: /* @__PURE__ */ jsxs(Annotation, {
		x,
		y,
		dx,
		dy,
		children: [
			/* @__PURE__ */ jsx(Connector, { ...styles?.connector }),
			subjectType === "circle" && /* @__PURE__ */ jsx(CircleSubject, { ...styles?.circleSubject }),
			subjectType === "line-vertical" && /* @__PURE__ */ jsx(LineSubject, {
				min: yMax,
				max: yMin,
				...styles?.lineSubject,
				orientation: "vertical"
			}),
			subjectType === "line-horizontal" && /* @__PURE__ */ jsx(LineSubject, {
				min: xMin,
				max: xMax,
				...styles?.lineSubject,
				orientation: "horizontal"
			}),
			renderLabel ? /* @__PURE__ */ jsx(HtmlLabel, {
				...styles?.label,
				...labelPosition,
				children: /* @__PURE__ */ jsx("div", {
					style: getSafariHTMLLabelPosition(),
					children: renderLabelPopover ? /* @__PURE__ */ jsx(LineChartAnnotationLabelWithPopover, {
						title,
						subtitle,
						renderLabel,
						renderLabelPopover
					}) : renderLabel({
						title,
						subtitle
					})
				})
			}) : /* @__PURE__ */ jsx("g", {
				ref: labelRef,
				children: /* @__PURE__ */ jsx(Label, {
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
export { LineChartAnnotation as default, getLabelPosition };

//# sourceMappingURL=line-chart-annotation.js.map