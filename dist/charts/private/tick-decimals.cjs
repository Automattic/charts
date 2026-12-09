let _visx_xychart = require("@visx/xychart");
let react = require("react");
const require_readings = require("./readings.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/private/tick-decimals.tsx
/**
* Whether every reading in the series is a whole number.
*
* @param series - The series visx renders.
* @return True when at least one reading exists and none has a fraction.
*/
const hasOnlyWholeNumbers = (series) => {
	let sawReading = false;
	for (const { data } of series) for (const point of data) {
		const value = point?.value;
		if (!require_readings.isReading(value)) continue;
		if (!Number.isInteger(value)) return false;
		sawReading = true;
	}
	return sawReading;
};
const EPSILON = 1e-12;
const tolerance = (scaled) => EPSILON * Math.max(1, Math.abs(scaled));
const isValidDecimals = (decimals) => Number.isInteger(decimals) && decimals >= 0;
const isOnDecimals = (value, decimals) => {
	const scaled = value * 10 ** decimals;
	return Math.abs(scaled - Math.round(scaled)) < tolerance(scaled);
};
/**
* The scale's ticks with those finer than `decimals` places dropped.
*
* d3 steps by 1, 2 or 5 times a power of ten, so every multiple of 10^-decimals inside the domain is one of its ticks.
*
* @param scale    - The value scale visx built.
* @param count    - Ticks to ask the scale for; undefined uses the scale's own default, as visx does.
* @param decimals - Decimal places a tick may carry; 0 keeps whole numbers.
* @return The kept ticks, or undefined when visx's own ticks need no change.
*/
const getTickDecimalValues = (scale, count, decimals = 0) => {
	const ticks = scale?.ticks?.(count);
	if (!ticks?.every((tick) => typeof tick === "number")) return;
	const kept = ticks.filter((tick) => isOnDecimals(tick, decimals));
	return kept.length > 1 && kept.length < ticks.length ? kept : void 0;
};
/**
* A value domain widened to the nearest `decimals` steps when fewer than two fit inside it, so the axis shows at least two ticks.
*
* @param domain   - The domain the chart would scale to.
* @param decimals - The axis's `tickDecimals`.
* @return The widened domain, or undefined when `domain` needs no change.
*/
const getTickDecimalsDomain = (domain, decimals) => {
	if (!domain || !isValidDecimals(decimals)) return;
	const scale = 10 ** decimals;
	const low = domain[0] * scale;
	const high = domain[1] * scale;
	if (Math.floor(high + tolerance(high)) - Math.ceil(low - tolerance(low)) >= 1) return;
	const floor = Math.floor(low + tolerance(low));
	const ceil = Math.max(Math.ceil(high - tolerance(high)), floor + 1);
	return [floor / scale, ceil / scale];
};
/**
* The decimals a value axis's ticks are held to: 0 for whole-number data, else the caller's `tickDecimals`.
*
* @param hasWholeNumberValues - Whether every plotted value is a whole number.
* @param tickDecimals         - The axis's `tickDecimals`.
* @return Decimal places, or undefined to keep visx's ticks.
*/
const getTickDecimals = (hasWholeNumberValues, tickDecimals) => {
	if (hasWholeNumberValues) return 0;
	return isValidDecimals(tickDecimals) ? tickDecimals : void 0;
};
/**
* Hands its children the chart's value-scale ticks, held to `decimals` places.
*
* @param props          - Component props.
* @param props.axis     - Which scale carries the values.
* @param props.numTicks - Ticks to ask the scale for.
* @param props.decimals - Decimal places a tick may carry, or undefined to keep visx's ticks.
* @param props.children - Renders the axis and grid with the tick values.
* @return The rendered children.
*/
const TickDecimals = ({ axis, numTicks, decimals, children }) => {
	const { xScale, yScale } = (0, react.useContext)(_visx_xychart.DataContext);
	const tickValues = decimals === void 0 ? void 0 : getTickDecimalValues(axis === "x" ? xScale : yScale, numTicks, decimals);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: children(tickValues) });
};
exports.TickDecimals = TickDecimals;
exports.getTickDecimalValues = getTickDecimalValues;
exports.getTickDecimals = getTickDecimals;
exports.getTickDecimalsDomain = getTickDecimalsDomain;
exports.hasOnlyWholeNumbers = hasOnlyWholeNumbers;

//# sourceMappingURL=tick-decimals.cjs.map