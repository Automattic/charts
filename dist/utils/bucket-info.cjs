let date_fns = require("date-fns");
const require_date_parsing = require("./date-parsing.cjs");
// src/utils/bucket-info.ts
const getInstant = (point) => {
	if (!point) return;
	if ("date" in point && point.date) return point.date.getTime();
	if ("dateString" in point && point.dateString) return require_date_parsing.parseAsLocalDate(point.dateString).getTime();
};
const getPointSpacingInHours = (data) => {
	return data.reduce((spacing, datom) => {
		const instants = [...new Set(datom.data.map((point) => getInstant(point)))].filter((time) => time !== void 0 && Number.isFinite(time)).sort((a, b) => a - b);
		return instants.reduce((seriesSpacing, time, index) => index === 0 ? seriesSpacing : Math.min(seriesSpacing, Math.abs((0, date_fns.differenceInHours)(time, instants[index - 1]))), spacing);
	}, Number.POSITIVE_INFINITY);
};
const SUB_DAILY_SPACING_HOURS = 23;
const MONTHLY_SPACING_HOURS = 672;
const getBucketResolution = (data, tickResolution) => {
	if (tickResolution) return tickResolution === "week" ? "day" : tickResolution;
	const spacingInHours = getPointSpacingInHours(data);
	if (spacingInHours < SUB_DAILY_SPACING_HOURS) return "hour";
	if (!Number.isFinite(spacingInHours) || spacingInHours < MONTHLY_SPACING_HOURS) return "day";
	return spacingInHours < 12 * MONTHLY_SPACING_HOURS ? "month" : "year";
};
/**
* How this data was classified, for consumers that render their own labels.
*
* @param data           - The series the chart draws, in any order, dated by `date` or `dateString`.
* @param tickResolution - Caller-declared bucket resolution, when known.
* @return The declared or inferred bucket, and the resolution formats key on.
*/
const getBucketInfo = (data, tickResolution) => ({
	bucket: tickResolution ?? getBucketResolution(data),
	displayResolution: getBucketResolution(data, tickResolution)
});
exports.getBucketInfo = getBucketInfo;
exports.getBucketResolution = getBucketResolution;

//# sourceMappingURL=bucket-info.cjs.map