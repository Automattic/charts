let react = require("react");
// src/hooks/use-zero-value-display.ts
/**
* Minimum pixel size for near-zero bars (non-zero values that would render too small).
* Using 3px to be visible but not misleading - larger values might look like actual data.
*/
const MIN_PIXEL_SIZE = 3;
/**
* Pixel size for zero-value bars (1px less than near-zero to be visually distinguishable).
*/
const ZERO_PIXEL_SIZE = 2;
const useZeroValueDisplay = (data, options = { enabled: false }) => {
	const { enabled, valueAxisLength } = options;
	return (0, react.useMemo)(() => {
		if (!enabled || !valueAxisLength || valueAxisLength <= 0) return data;
		let maxAbsoluteValue = 0;
		for (const series of data) for (const point of series.data) if (point.value !== null && point.value !== 0) maxAbsoluteValue = Math.max(maxAbsoluteValue, Math.abs(point.value));
		if (maxAbsoluteValue === 0) return data;
		const minNonZeroValue = Math.min(MIN_PIXEL_SIZE / valueAxisLength * maxAbsoluteValue, maxAbsoluteValue);
		const zeroVisualValue = Math.min(ZERO_PIXEL_SIZE / valueAxisLength * maxAbsoluteValue, maxAbsoluteValue);
		return data.map((series) => ({
			...series,
			data: series.data.map((point) => {
				if (point.value === 0) return {
					...point,
					visualValue: zeroVisualValue
				};
				if (point.value === null) return point;
				if (Math.abs(point.value) < minNonZeroValue) return {
					...point,
					visualValue: Math.sign(point.value) * minNonZeroValue
				};
				return point;
			})
		}));
	}, [
		data,
		enabled,
		valueAxisLength
	]);
};
exports.useZeroValueDisplay = useZeroValueDisplay;

//# sourceMappingURL=use-zero-value-display.cjs.map