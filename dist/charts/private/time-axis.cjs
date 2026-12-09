let _visx_curve = require("@visx/curve");
let _visx_scale = require("@visx/scale");
let date_fns = require("date-fns");
const require_bucket_info = require("../../utils/bucket-info.cjs");
const require_date_formatting = require("../../utils/date-formatting.cjs");
// src/charts/private/time-axis.ts
const X_TICK_WIDTH = 60;
const getCurveType = (type, smoothing) => {
	if (!type) return smoothing ? _visx_curve.curveCatmullRom : _visx_curve.curveLinear;
	switch (type) {
		case "smooth": return _visx_curve.curveCatmullRom;
		case "monotone": return _visx_curve.curveMonotoneX;
		case "linear": return _visx_curve.curveLinear;
		default: return _visx_curve.curveLinear;
	}
};
const YEAR_TICK = { year: "numeric" };
const DATE_TICK = {
	month: "short",
	day: "numeric"
};
const HOUR_TICK = { hour: "numeric" };
const MONTH_TICK = { month: "short" };
const boundaryFormat = (isAnchor, atBoundary, between) => {
	const format = (timestamp) => isAnchor(new Date(timestamp)) ? atBoundary(timestamp) : between(timestamp);
	format.isAnchor = isAnchor;
	return format;
};
const tickFormats = (formatting) => {
	const clock = require_date_formatting.createZonedClock(formatting.timeZone);
	const year = require_date_formatting.createDateFormatter(YEAR_TICK, formatting);
	const date = require_date_formatting.createDateFormatter(DATE_TICK, formatting);
	const hour = require_date_formatting.createDateFormatter(HOUR_TICK, formatting);
	const month = require_date_formatting.createDateFormatter(MONTH_TICK, formatting);
	const datedTick = (timestamp) => date(timestamp);
	datedTick.anchorsAtLabelChange = true;
	return {
		year,
		date: datedTick,
		dateOrHour: boundaryFormat((value) => clock(value).hour === 0, date, hour),
		hour,
		monthOrYear: boundaryFormat((value) => clock(value).month === 1, year, month)
	};
};
const getSpan = (sortedData) => {
	const bounds = sortedData.map((datom) => [datom.data.at(0)?.date, datom.data.at(-1)?.date]).filter(([first, last]) => Number.isFinite(Number(first)) && Number.isFinite(Number(last)));
	if (!bounds.length) return null;
	return {
		minX: Math.min(...bounds.map(([first]) => Number(first))),
		maxX: Math.max(...bounds.map(([, last]) => Number(last)))
	};
};
/**
* The most informative tick format for a bucket resolution and the span on screen.
*
* @param sortedData     - Series as returned by `useChartDataTransform`.
* @param tickResolution - Caller-declared bucket resolution, when known.
* @param formatting     - Host locale and time zone.
* @param domain         - The effective scale domain, or undefined for the data's own extent.
* @return The formatter the axis labels its ticks with.
*/
const getFormatter = (sortedData, tickResolution, formatting = {}, domain) => {
	const format = tickFormats(formatting);
	const resolution = require_bucket_info.getBucketResolution(sortedData, tickResolution);
	if (resolution === "year") return format.year;
	if (resolution === "month") return format.monthOrYear;
	const span = domain ? {
		minX: domain[0].getTime(),
		maxX: domain[1].getTime()
	} : getSpan(sortedData);
	if (!span) return format.date;
	const diffInHours = Math.abs((0, date_fns.differenceInHours)(span.maxX, span.minX));
	if (resolution === "hour") {
		if (diffInHours < 24) return format.hour;
		if (diffInHours <= 168) return format.dateOrHour;
	}
	return Math.abs((0, date_fns.differenceInYears)(span.maxX, span.minX)) <= 1 ? format.date : format.year;
};
/**
* The instants a set of series spans, as a scale domain.
*
* @param sortedData - Series as returned by `useChartDataTransform`.
* @return Earliest and latest dated point, or undefined when nothing is dated.
*/
const getSeriesExtent = (sortedData) => {
	const span = getSpan(sortedData);
	return span ? [new Date(span.minX), new Date(span.maxX)] : void 0;
};
const getAnchorIndices = (domain, tickFormatter, labels) => {
	if (tickFormatter.anchorsAtLabelChange) return labels.reduce((indices, label, index) => {
		if (index === 0 || label !== labels[index - 1]) indices.push(index);
		return indices;
	}, []);
	const { isAnchor } = tickFormatter;
	if (!isAnchor) return [];
	return domain.reduce((indices, date, index) => {
		if (isAnchor(date)) indices.push(index);
		return indices;
	}, []);
};
const getCandidateSteps = (length, maxTicks, anchorSpacing) => {
	const steps = /* @__PURE__ */ new Set();
	for (let count = maxTicks; count > 1; count--) {
		steps.add(Math.max(1, Math.floor((length - 1) / (count - 1))));
		steps.add(Math.max(1, Math.ceil((length - 1) / (count - 1))));
	}
	if (anchorSpacing) {
		for (let divisor = 1; divisor <= anchorSpacing; divisor++) if (anchorSpacing % divisor === 0) steps.add(anchorSpacing / divisor);
		const minStep = Math.floor((length - 1) / Math.max(1, maxTicks)) + 1;
		steps.add(Math.ceil(minStep / anchorSpacing) * anchorSpacing);
	}
	return steps;
};
/**
* Tick values sampled by index, for the bar chart's band axis and for evenly
* spaced points on a continuous one.
*
* visx samples by index from offset zero, blind to which labels carry a boundary
* and without collapsing repeats — so the tick that prints the year or the date
* often isn't sampled at all, and a long series can show the same label twice.
* Choose the values instead: sweep the evenly spaced candidates, including those
* that step from anchor to anchor, and keep the one that reaches the most anchors
* without thinning the axis or putting two identical labels side by side.
*
* @param domain        - Buckets in axis order.
* @param tickFormatter - Formatter the axis will render these values with.
* @param maxTicks      - Most ticks the axis should carry.
* @return Values to hand the axis as `tickValues`.
*/
const getBandTickValues = (domain, tickFormatter, maxTicks) => {
	if (!domain.length) return [];
	const domainLabels = domain.map((date) => tickFormatter(date.getTime()));
	const anchorIndices = getAnchorIndices(domain, tickFormatter, domainLabels);
	const candidates = [];
	const consider = (indices) => {
		if (!indices.length || indices.length > maxTicks) return;
		if (!indices.some((index, position) => position > 0 && domainLabels[index] === domainLabels[indices[position - 1]])) candidates.push(indices);
	};
	const anchorSpacing = anchorIndices.length > 1 ? anchorIndices[1] - anchorIndices[0] : null;
	for (const step of getCandidateSteps(domain.length, maxTicks, anchorSpacing)) for (let offset = 0; offset < step; offset++) {
		const indices = [];
		for (let index = offset; index < domain.length; index += step) indices.push(index);
		consider(indices);
	}
	const minStride = Math.max(1, Math.ceil(anchorIndices.length / maxTicks));
	for (let stride = minStride; stride <= anchorIndices.length; stride++) {
		const stepped = [];
		for (let position = 0; position < anchorIndices.length; position += stride) stepped.push(anchorIndices[position]);
		consider(stepped);
	}
	if (!candidates.length) return [domain[0]];
	const densest = candidates.reduce((most, indices) => Math.max(most, indices.length), 0);
	const anchorIndexSet = new Set(anchorIndices);
	const anchorsIn = (indices) => indices.filter((index) => anchorIndexSet.has(index)).length;
	return candidates.filter((indices) => indices.length >= densest - 1).reduce((chosen, indices) => {
		const gain = anchorsIn(indices) - anchorsIn(chosen);
		return gain > 0 || gain === 0 && indices.length > chosen.length ? indices : chosen;
	}).map((index) => domain[index]);
};
/**
* The most x-axis ticks a chart of this width has room for.
*
* @param chartWidth - Chart width in pixels.
* @return A tick budget of at least one.
*/
const getMaxTicksForWidth = (chartWidth) => Math.max(1, Math.floor(chartWidth / X_TICK_WIDTH));
const MIN_GAP_IN_LABELS = .9;
const nearestValue = (sorted, target) => {
	let low = 0;
	let high = sorted.length - 1;
	while (low < high) {
		const middle = Math.floor((low + high) / 2);
		if (sorted[middle] < target) low = middle + 1;
		else high = middle;
	}
	const above = sorted[low];
	const below = low > 0 ? sorted[low - 1] : above;
	return Math.abs(above - target) <= Math.abs(below - target) ? above : below;
};
const getPositionTickValues = (points, tickFormatter, maxTicks, axis) => {
	const times = points.map((point) => point.getTime());
	const { first, last } = axis;
	if (maxTicks <= 1 || times.length === 1 || first === last) return [points[0]];
	const step = (last - first) / (maxTicks - 1);
	const labels = points.map((point) => tickFormatter(point.getTime()));
	const minGap = (last - first) / maxTicks * MIN_GAP_IN_LABELS;
	const anchors = getAnchorIndices(points, tickFormatter, labels).map((index) => times[index]);
	const chosen = [];
	let lastLabel = null;
	for (let index = 0; index < maxTicks; index++) {
		const target = first + index * step;
		const anchor = anchors.length ? nearestValue(anchors, target) : null;
		let tick = anchor !== null && Math.abs(anchor - target) <= step / 2 ? anchor : null;
		if (tick === null) {
			const point = nearestValue(times, target);
			tick = Math.abs(point - target) <= step / 2 ? point : target;
		}
		const previous = chosen[chosen.length - 1];
		if (previous !== void 0 && (tick <= previous || tick - previous < minGap)) continue;
		const label = tickFormatter(tick);
		if (label === lastLabel) continue;
		chosen.push(tick);
		lastLabel = label;
	}
	return chosen.map((timestamp) => new Date(timestamp));
};
const isIndexSamplingUnusable = (ticks, points, maxTicks, axis) => {
	if (ticks.length < 2 || points.length < 2) return false;
	const span = axis.last - axis.first;
	if (!span) return false;
	return ticks.slice(1).reduce((nearest, tick, index) => Math.min(nearest, tick.getTime() - ticks[index].getTime()), 1e400) < span / maxTicks * MIN_GAP_IN_LABELS || ticks.length < Math.min(maxTicks, points.length) / 3;
};
/**
* Tick values for a continuous time axis, chosen from the points it draws.
*
* Sampled by index while the points are evenly spaced, which keeps the axis on
* the calendar boundaries `getBandTickValues` steers towards, and by position
* once they are not, where an index stride crowds one end of the scale.
*
* Values are taken from the data wherever there is one to take, so a local time
* that does not exist cannot become a tick and DST needs no special case. Only a
* target stranded in a gap is constructed, as a plain instant.
*
* @param sortedData    - Series as returned by `useChartDataTransform`.
* @param domain        - The effective scale domain, or undefined for all data.
* @param tickFormatter - The formatter the ticks will be labeled with.
* @param maxTicks      - The most ticks the axis has room for.
* @return Tick dates, or null when no series carries a usable date.
*/
const getTimeAxisTickValues = (sortedData, domain, tickFormatter, maxTicks) => {
	const byTimestamp = /* @__PURE__ */ new Map();
	for (const series of sortedData) for (const point of series.data) {
		const date = point.date;
		if (date instanceof Date && Number.isFinite(date.getTime())) byTimestamp.set(date.getTime(), date);
	}
	if (!byTimestamp.size) return null;
	const min = domain?.[0]?.getTime();
	const max = domain?.[1]?.getTime();
	const visible = [...byTimestamp.keys()].sort((a, b) => a - b).filter((timestamp) => (min === void 0 || timestamp >= min) && (max === void 0 || timestamp <= max)).map((timestamp) => byTimestamp.get(timestamp));
	const axis = {
		first: min ?? visible[0].getTime(),
		last: max ?? visible[visible.length - 1].getTime()
	};
	const ticks = getBandTickValues(visible, tickFormatter, maxTicks);
	return isIndexSamplingUnusable(ticks, visible, maxTicks, axis) ? getPositionTickValues(visible, tickFormatter, maxTicks, axis) : ticks;
};
const guessOptimalNumTicks = (data, chartWidth, tickFormatter) => {
	const span = getSpan(data);
	if (!span) return 1;
	const xScale = (0, _visx_scale.scaleTime)({ domain: [span.minX, span.maxX] });
	const upperBound = Math.min(data[0]?.data.length || 3, Math.ceil(chartWidth / X_TICK_WIDTH));
	let secondBestGuess = 1;
	for (let numTicks = upperBound; numTicks > 1; --numTicks) {
		const ticks = xScale.ticks(numTicks).map((d) => tickFormatter(d.getTime()));
		if (ticks.length > upperBound) continue;
		secondBestGuess = Math.max(secondBestGuess, ticks.length);
		if (Array.from(new Set(ticks)).length === 1) return 1;
		if (ticks.some((tick, idx) => idx > 0 && tick === ticks[idx - 1])) continue;
		return ticks.length;
	}
	return Math.max(1, secondBestGuess);
};
exports.getBandTickValues = getBandTickValues;
exports.getCurveType = getCurveType;
exports.getFormatter = getFormatter;
exports.getMaxTicksForWidth = getMaxTicksForWidth;
exports.getSeriesExtent = getSeriesExtent;
exports.getTimeAxisTickValues = getTimeAxisTickValues;
exports.guessOptimalNumTicks = guessOptimalNumTicks;

//# sourceMappingURL=time-axis.cjs.map