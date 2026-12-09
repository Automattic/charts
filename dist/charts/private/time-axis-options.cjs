const require_time_axis = require("./time-axis.cjs");
// src/charts/private/time-axis-options.ts
const toDateDomain = (domain) => domain ? [new Date(domain[0]), new Date(domain[1])] : void 0;
/**
* The x-axis options for a continuous time chart, shared by LineChart and AreaChart.
*
* Kept in one place so the tick-selection logic isn't duplicated between them.
*
* @param args                  - Named arguments.
* @param args.dataSorted       - Series as returned by `useChartDataTransform`.
* @param args.width            - Chart width in pixels, which bounds how many ticks fit.
* @param args.axisOptions      - The caller's `options.axis.x`.
* @param args.scaleDomain      - The caller's `options.xScale.domain`.
* @param args.zoomDomain       - The chart's current zoom window, when zoomed.
* @param args.formatting       - Host locale and time zone.
* @param args.isSeriesRendered - Whether visx mounts a series, i.e. the legend shows it. Defaults to all of them.
* @return Options ready to spread into the chart's `axis.x`; `orientation` is always set.
*/
const buildTimeAxisOptions = ({ dataSorted, width, axisOptions, scaleDomain, zoomDomain, formatting, isSeriesRendered }) => {
	const { tickResolution, tickFormat, tickValues: callerTickValues, numTicks: callerNumTicks, orientation: callerOrientation, display: callerDisplay, ...rest } = axisOptions ?? {};
	const rendered = isSeriesRendered ? dataSorted.filter(isSeriesRendered) : dataSorted;
	const effectiveDomain = zoomDomain ?? toDateDomain(scaleDomain) ?? require_time_axis.getSeriesExtent(rendered);
	const ownFormatter = require_time_axis.getFormatter(rendered, tickResolution, formatting, effectiveDomain);
	const formatter = tickFormat || ownFormatter;
	const ownTickValues = tickFormat || callerTickValues ? null : require_time_axis.getTimeAxisTickValues(rendered, effectiveDomain, ownFormatter, callerNumTicks ?? require_time_axis.getMaxTicksForWidth(width));
	const tickValues = callerTickValues ?? (ownTickValues?.length ? ownTickValues : void 0);
	const numTicks = callerNumTicks ?? (tickValues ? void 0 : require_time_axis.guessOptimalNumTicks(rendered, width, formatter));
	return {
		orientation: callerOrientation ?? "bottom",
		tickFormat: formatter,
		display: callerDisplay ?? true,
		...rest,
		...tickValues ? { tickValues } : {},
		...numTicks === void 0 ? {} : { numTicks }
	};
};
exports.buildTimeAxisOptions = buildTimeAxisOptions;

//# sourceMappingURL=time-axis-options.cjs.map