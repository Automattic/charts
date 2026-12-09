import { __ } from "@wordpress/i18n";
import clsx from "clsx";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Chart } from "react-google-charts";
import { TooltipTheme } from "../../components/tooltip/private/tooltip-theme.js";
import { GlobalChartsContext, GlobalChartsProvider } from "../../providers/chart-context/global-charts-provider.js";
import { useChartScopeElement } from "../../providers/chart-scope/use-chart-scope-element.js";
import { useGlobalChartsContext } from "../../providers/chart-context/hooks/use-global-charts-context.js";
import { CATALOG_POINTERS } from "../../providers/chart-context/private/catalog-pointers.js";
import { lightenHexColor, normalizeColorToHex } from "../../utils/color-utils.js";
import { resolveCssVariable } from "../../utils/resolve-css-var.js";
import { sanitizeHtml } from "../../utils/sanitize-html.js";
import { Center } from "../private/center/center.js";
import { withResponsive } from "../private/with-responsive/with-responsive.js";
import geo_chart_module_default from "./geo-chart.module.scss.js";
import { useLoaderRetry } from "./private/use-loader-retry.js";
import { useTooltipPosition } from "./private/use-tooltip-position.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/charts/geo-chart/geo-chart.tsx
/**
* External dependencies
*/
/**
* Internal dependencies
*/
const DEFAULT_FEATURE_FILL_COLOR = "#ffffff";
const DEFAULT_BACKGROUND_COLOR = "#ffffff";
const GEO_CHART_PACKAGES = [
	"corechart",
	"controls",
	"geochart"
];
const GOOGLE_CHARTS_ERROR_ID_PREFIX = "google-visualization-errors-";
const GOOGLE_CHARTS_ERROR_WRAPPER_INFIX = "-all-";
/**
* Collects Google Charts error elements rendered inside a chart container.
*
* @param container - The chart container element to scan.
* @return Errors found in the container, one per error span.
*/
function collectRenderedGeoChartErrors(container) {
	const elements = container.querySelectorAll(`[id^="${GOOGLE_CHARTS_ERROR_ID_PREFIX}"]`);
	return Array.from(elements).filter((element) => !element.id.includes(GOOGLE_CHARTS_ERROR_WRAPPER_INFIX)).map((element) => ({
		id: element.id,
		message: element.textContent?.trim() ?? ""
	})).filter((error) => error.message.length > 0);
}
/**
* Whether a node added to the chart container is — or contains — a Google
* Charts error element. Also matches text appended into an existing error
* span, in case Google fills the message after inserting the element.
*
* @param node - The added DOM node to inspect.
* @return Whether the node involves a Google Charts error element.
*/
function involvesGeoChartErrorElement(node) {
	if (node.nodeType === Node.TEXT_NODE) return !!node.parentElement?.id.startsWith(GOOGLE_CHARTS_ERROR_ID_PREFIX);
	if (!(node instanceof HTMLElement)) return false;
	return node.id.startsWith(GOOGLE_CHARTS_ERROR_ID_PREFIX) || node.querySelector(`[id^="${GOOGLE_CHARTS_ERROR_ID_PREFIX}"]`) !== null;
}
const isTooltipColumn = (column) => typeof column === "object" && column !== null && "role" in column && column.role === "tooltip";
const hasHtmlFlag = (columnOrCell) => typeof columnOrCell === "object" && columnOrCell !== null && "p" in columnOrCell && typeof columnOrCell.p === "object" && columnOrCell.p !== null && "html" in columnOrCell.p && !!columnOrCell.p.html;
const sanitizeIfString = (value) => typeof value === "string" ? sanitizeHtml(value) : value;
/**
* Sanitizes a tooltip cell Google will render as markup, whether a string or a `{ v, f, p }` object.
*
* @param cell - The tooltip cell.
* @return The cell with its markup sanitized.
*/
function sanitizeTooltipCell(cell) {
	if (typeof cell !== "object" || cell === null) return sanitizeIfString(cell);
	return {
		...cell,
		..."v" in cell && { v: sanitizeIfString(cell.v) },
		..."f" in cell && { f: sanitizeIfString(cell.f) }
	};
}
/**
* Normalizes the raw Google Charts error event into the GeoChart error shape.
*
* @param eventArgs - Error event payload from react-google-charts.
* @return Normalized GeoChart error.
*/
function normalizeGeoChartError(eventArgs) {
	const payload = Array.isArray(eventArgs) ? eventArgs[0] : eventArgs;
	if (!payload || typeof payload !== "object") return {};
	const { id, message, detailedMessage, options } = payload;
	return {
		...typeof id === "string" && { id },
		...typeof message === "string" && { message },
		...typeof detailedMessage === "string" && { detailedMessage },
		...options && typeof options === "object" && !Array.isArray(options) && { options }
	};
}
/**
* Renders a geographical chart using Google Charts GeoChart to visualize data.
*
* Supports the full Google Charts data format including custom tooltips, formatted values,
* and multiple data columns for maximum flexibility.
*
* Locations can be identified by full name (e.g., 'United States', 'California') or codes
* (e.g., 'US', 'US-CA'). Full names are recommended for better readability in tooltips.
*
* @param props                   - The props for the GeoChart component
* @param props.data              - Data in Google Charts format (array of arrays with headers)
* @param props.ariaLabel         - Accessible name of the chart
* @param props.width             - Width of the chart in pixels
* @param props.height            - Height of the chart in pixels
* @param props.region            - Region to display ('world', 'US', or ISO 3166-1 alpha-2 code)
* @param props.resolution        - Resolution level ('countries', 'provinces', or 'metros')
* @param props.displayMode       - Plot rows as shaded areas ('regions') or markers ('markers')
* @param props.domain            - Country code whose viewpoint sets the disputed borders
* @param props.onError           - Optional callback for Google Charts errors
* @param props.className         - Additional CSS class name for the chart container
* @param props.renderPlaceholder - Optional render function for the loading placeholder
* @return A React component displaying an interactive map with data visualization
*/
const GeoChartInternal = ({ className, data, ariaLabel, width, height, region = "world", resolution = "countries", displayMode = "regions", domain, onError, renderPlaceholder }) => {
	const { getElementStyles } = useGlobalChartsContext();
	const scopeElement = useChartScopeElement();
	const containerRef = useRef(null);
	const reportedErrorIdsRef = useRef(/* @__PURE__ */ new Set());
	const [isLoaded, setIsLoaded] = useState(false);
	useEffect(() => {
		const container = containerRef.current;
		if (!onError || !container || typeof MutationObserver === "undefined") return;
		const reportRenderedErrors = () => {
			for (const error of collectRenderedGeoChartErrors(container)) {
				if (reportedErrorIdsRef.current.has(error.id)) continue;
				reportedErrorIdsRef.current.add(error.id);
				onError(error);
			}
		};
		const observer = new MutationObserver((records) => {
			if (records.some((record) => Array.from(record.addedNodes).some(involvesGeoChartErrorElement))) reportRenderedErrors();
		});
		observer.observe(container, {
			childList: true,
			subtree: true
		});
		reportRenderedErrors();
		return () => observer.disconnect();
	}, [onError]);
	useTooltipPosition(containerRef);
	const handleLoad = useCallback(() => setIsLoaded(true), []);
	const { attempt, loaderUrl } = useLoaderRetry();
	const loadingPlaceholder = /* @__PURE__ */ jsx(Center, {
		className: clsx("geo-chart", geo_chart_module_default.container, className),
		style: {
			width,
			height
		},
		children: renderPlaceholder ? renderPlaceholder() : __("Loading map", "jetpack-charts")
	});
	const fullColorHex = getElementStyles({ index: 0 }).color;
	const lightColorHex = lightenHexColor(fullColorHex, .8);
	const backgroundColorHex = normalizeColorToHex(CATALOG_POINTERS.background, scopeElement, resolveCssVariable) || DEFAULT_BACKGROUND_COLOR;
	const defaultFillColorHex = normalizeColorToHex(CATALOG_POINTERS.surfaceSecondary, scopeElement, resolveCssVariable) || DEFAULT_FEATURE_FILL_COLOR;
	const sanitizedData = useMemo(() => {
		if (data.length === 0) return data;
		const tooltipColumns = data[0].flatMap((column, index) => isTooltipColumn(column) ? [{
			index,
			isHtml: hasHtmlFlag(column)
		}] : []);
		if (tooltipColumns.length === 0) return data;
		const sanitizedRows = data.slice(1).map((row) => {
			const newRow = [...row];
			for (const { index, isHtml } of tooltipColumns) if (isHtml || hasHtmlFlag(newRow[index])) newRow[index] = sanitizeTooltipCell(newRow[index]);
			return newRow;
		});
		return [data[0], ...sanitizedRows];
	}, [data]);
	const options = useMemo(() => ({
		...region !== "world" && { region },
		...resolution !== "countries" && { resolution },
		...displayMode !== "regions" && { displayMode },
		...domain && { domain },
		colorAxis: { colors: [lightColorHex, fullColorHex] },
		backgroundColor: backgroundColorHex,
		datalessRegionColor: defaultFillColorHex,
		defaultColor: defaultFillColorHex,
		tooltip: {
			trigger: "focus",
			isHtml: true
		},
		legend: "none",
		keepAspectRatio: true
	}), [
		region,
		resolution,
		displayMode,
		domain,
		lightColorHex,
		fullColorHex,
		backgroundColorHex,
		defaultFillColorHex
	]);
	const chartEvents = useMemo(() => {
		const readyEvent = {
			eventName: "ready",
			callback: () => {
				containerRef.current?.querySelectorAll("svg").forEach((svg) => svg.setAttribute("aria-hidden", "true"));
			}
		};
		if (!onError) return [readyEvent];
		return [readyEvent, {
			eventName: "error",
			callback: ({ eventArgs }) => {
				onError(normalizeGeoChartError(eventArgs));
			}
		}];
	}, [onError]);
	return /* @__PURE__ */ jsxs(Center, {
		ref: containerRef,
		role: "group",
		"aria-label": ariaLabel ?? __("Geo chart", "jetpack-charts"),
		className: clsx("geo-chart", geo_chart_module_default.container, className),
		style: {
			width,
			height
		},
		children: [!isLoaded && loadingPlaceholder, /* @__PURE__ */ jsx(TooltipTheme, { children: /* @__PURE__ */ jsx(Chart, {
			chartLoaderScriptUrl: loaderUrl,
			chartType: "GeoChart",
			chartPackages: GEO_CHART_PACKAGES,
			width,
			height,
			data: sanitizedData,
			options,
			chartEvents,
			onLoad: handleLoad
		}, attempt) })]
	});
};
const GeoChartWithProvider = (props) => {
	if (useContext(GlobalChartsContext)) return /* @__PURE__ */ jsx(GeoChartInternal, { ...props });
	return /* @__PURE__ */ jsx(GlobalChartsProvider, { children: /* @__PURE__ */ jsx(GeoChartInternal, { ...props }) });
};
GeoChartWithProvider.displayName = "GeoChart";
const GeoChartResponsive = withResponsive(GeoChartWithProvider);
export { GeoChartWithProvider as GeoChartUnresponsive, GeoChartResponsive as default };

//# sourceMappingURL=geo-chart.js.map