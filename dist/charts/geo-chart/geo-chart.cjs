const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _wordpress_i18n = require("@wordpress/i18n");
let clsx = require("clsx");
let react = require("react");
let react_google_charts = require("react-google-charts");
const require_tooltip_theme = require("../../components/tooltip/private/tooltip-theme.cjs");
const require_global_charts_provider = require("../../providers/chart-context/global-charts-provider.cjs");
const require_use_chart_scope_element = require("../../providers/chart-scope/use-chart-scope-element.cjs");
const require_use_global_charts_context = require("../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_catalog_pointers = require("../../providers/chart-context/private/catalog-pointers.cjs");
const require_color_utils = require("../../utils/color-utils.cjs");
const require_resolve_css_var = require("../../utils/resolve-css-var.cjs");
const require_sanitize_html = require("../../utils/sanitize-html.cjs");
const require_center = require("../private/center/center.cjs");
const require_with_responsive = require("../private/with-responsive/with-responsive.cjs");
const require_geo_chart_module = require("./geo-chart.module.scss.cjs");
const require_use_loader_retry = require("./private/use-loader-retry.cjs");
const require_use_tooltip_position = require("./private/use-tooltip-position.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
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
const sanitizeIfString = (value) => typeof value === "string" ? require_sanitize_html.sanitizeHtml(value) : value;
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
	const { getElementStyles } = require_use_global_charts_context.useGlobalChartsContext();
	const scopeElement = require_use_chart_scope_element.useChartScopeElement();
	const containerRef = (0, react.useRef)(null);
	const reportedErrorIdsRef = (0, react.useRef)(/* @__PURE__ */ new Set());
	const [isLoaded, setIsLoaded] = (0, react.useState)(false);
	(0, react.useEffect)(() => {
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
	require_use_tooltip_position.useTooltipPosition(containerRef);
	const handleLoad = (0, react.useCallback)(() => setIsLoaded(true), []);
	const { attempt, loaderUrl } = require_use_loader_retry.useLoaderRetry();
	const loadingPlaceholder = /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_center.Center, {
		className: (0, clsx.default)("geo-chart", require_geo_chart_module.container, className),
		style: {
			width,
			height
		},
		children: renderPlaceholder ? renderPlaceholder() : (0, _wordpress_i18n.__)("Loading map", "jetpack-charts")
	});
	const fullColorHex = getElementStyles({ index: 0 }).color;
	const lightColorHex = require_color_utils.lightenHexColor(fullColorHex, .8);
	const backgroundColorHex = require_color_utils.normalizeColorToHex(require_catalog_pointers.CATALOG_POINTERS.background, scopeElement, require_resolve_css_var.resolveCssVariable) || DEFAULT_BACKGROUND_COLOR;
	const defaultFillColorHex = require_color_utils.normalizeColorToHex(require_catalog_pointers.CATALOG_POINTERS.surfaceSecondary, scopeElement, require_resolve_css_var.resolveCssVariable) || DEFAULT_FEATURE_FILL_COLOR;
	const sanitizedData = (0, react.useMemo)(() => {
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
	const options = (0, react.useMemo)(() => ({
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
	const chartEvents = (0, react.useMemo)(() => {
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
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(require_center.Center, {
		ref: containerRef,
		role: "group",
		"aria-label": ariaLabel ?? (0, _wordpress_i18n.__)("Geo chart", "jetpack-charts"),
		className: (0, clsx.default)("geo-chart", require_geo_chart_module.container, className),
		style: {
			width,
			height
		},
		children: [!isLoaded && loadingPlaceholder, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_tooltip_theme.TooltipTheme, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_google_charts.Chart, {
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
	if ((0, react.useContext)(require_global_charts_provider.GlobalChartsContext)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GeoChartInternal, { ...props });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_global_charts_provider.GlobalChartsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GeoChartInternal, { ...props }) });
};
GeoChartWithProvider.displayName = "GeoChart";
const GeoChartResponsive = require_with_responsive.withResponsive(GeoChartWithProvider);
exports.GeoChartUnresponsive = GeoChartWithProvider;
exports.default = GeoChartResponsive;

//# sourceMappingURL=geo-chart.cjs.map