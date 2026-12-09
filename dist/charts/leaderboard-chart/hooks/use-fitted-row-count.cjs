let react = require("react");
// src/charts/leaderboard-chart/hooks/use-fitted-row-count.ts
/**
* Fractional layout rounding can put a row's bottom a hair past the container's
* without any visible clipping. Allow that much slack before hiding a row.
*
* Exported so tests and stories assert against the real tolerance rather than
* restating it.
*/
const SUBPIXEL_TOLERANCE = .5;
const NO_PINNED_ROWS = [];
/**
* Counts how many leading rows fit inside the content container.
*
* Rows are read from the DOM rather than derived from constants: row height
* depends on `--a8c-charts-dimension-leaderboard-row-gap`, label wrapping, and
* whatever a caller renders as a label, so any restated number would drift.
*
* Every row is a `listitem` div, a direct grid child marked with `data-row-index`;
* interactive rows hold a button inside it.
*
* With pinned rows or an overflow row the count comes from every row's height instead, as
* the rows shown are no longer one leading run.
*
* @param enabled       - Whether to measure at all. When false every row fits.
* @param rowCount      - Total number of rows rendered.
* @param data          - Rendered row data, whose geometry may change without changing the count.
* @param pinnedIndices - Rows kept after the others when rows are hidden. Must be a stable array.
* @param foldsOverflow - Whether one overflow row stands in for the hidden rows.
* @return Ref for the content container and which rows fit.
*/
function useFittedRowCount(enabled, rowCount, data, pinnedIndices = NO_PINNED_ROWS, foldsOverflow = false) {
	const contentRef = (0, react.useRef)(null);
	const [fittedCount, setFittedCount] = (0, react.useState)(rowCount);
	const [tailCount, setTailCount] = (0, react.useState)(0);
	const [needsOverflow, setNeedsOverflow] = (0, react.useState)(false);
	const [isMeasurable, setIsMeasurable] = (0, react.useState)(true);
	const overflowHeight = (0, react.useRef)(0);
	const measuredData = (0, react.useRef)(data);
	const ordersRows = pinnedIndices.length > 0 || foldsOverflow;
	const measure = (0, react.useCallback)(() => {
		const content = contentRef.current;
		if (!content) return;
		content.scrollTop = 0;
		const rows = content.querySelectorAll(":scope > [data-leaderboard-grid] > [data-row-index]");
		const rects = [];
		rows.forEach((row) => {
			const index = Number(row.getAttribute("data-row-index"));
			if (Number.isInteger(index) && index >= 0 && index < rowCount) rects[index] = row.getBoundingClientRect();
		});
		if (rects.length === 0) {
			setIsMeasurable(false);
			setFittedCount(rowCount);
			setTailCount(0);
			setNeedsOverflow(false);
			return;
		}
		setIsMeasurable(true);
		if (ordersRows) {
			const measured = rects.filter((rect) => rect !== void 0);
			const overflowRect = content.querySelector(":scope > [data-leaderboard-grid] > [data-row-overflow]")?.getBoundingClientRect();
			const laidOut = [...measured, ...overflowRect ? [overflowRect] : []].sort((a, b) => a.top - b.top);
			const gap = laidOut.length > 1 ? Math.max(0, laidOut[1].top - laidOut[0].bottom) : 0;
			const available = content.getBoundingClientRect().bottom + SUBPIXEL_TOLERANCE - laidOut[0].top;
			const stack = (heights) => heights.reduce((sum, height) => sum + height, 0) + gap * Math.max(0, heights.length - 1);
			const pinned = new Set(pinnedIndices);
			const leading = [];
			const tail = [];
			for (let index = 0; index < rowCount; index++) {
				const rect = rects[index];
				(pinned.has(index) ? tail : leading).push(rect ? rect.bottom - rect.top : 0);
			}
			const settle = (fits, shownTail, overflow) => {
				setFittedCount((current) => current === fits ? current : fits);
				setTailCount((current) => current === shownTail ? current : shownTail);
				setNeedsOverflow((current) => current === overflow ? current : overflow);
			};
			if (stack([...leading, ...tail]) <= available) {
				settle(leading.length, tail.length, false);
				return;
			}
			if (foldsOverflow) {
				if (overflowRect) overflowHeight.current = Math.max(overflowHeight.current, overflowRect.bottom - overflowRect.top);
				tail.unshift(overflowRect ? overflowHeight.current : leading[leading.length - 1] ?? 0);
			}
			for (let fits = leading.length - 1; fits >= 1; fits--) if (stack([...leading.slice(0, fits), ...tail]) <= available) {
				settle(fits, tail.length, foldsOverflow);
				return;
			}
			if (foldsOverflow && tail.length > 1) {
				for (let fits = leading.length - 1; fits >= 1; fits--) if (stack([...leading.slice(0, fits), tail[0]]) <= available) {
					settle(fits, 1, true);
					return;
				}
			}
			let shownTail = tail.length;
			while (shownTail > 0 && stack(tail.slice(0, shownTail)) > available) shownTail--;
			settle(0, shownTail, foldsOverflow);
			return;
		}
		const contentBottom = content.getBoundingClientRect().bottom + SUBPIXEL_TOLERANCE;
		let fits = 0;
		while (fits < rects.length && rects[fits]?.bottom <= contentBottom) fits++;
		setFittedCount((current) => current === fits ? current : fits);
		setTailCount(0);
		setNeedsOverflow(false);
	}, [
		rowCount,
		ordersRows,
		pinnedIndices,
		foldsOverflow
	]);
	(0, react.useLayoutEffect)(() => {
		if (!enabled) {
			setFittedCount(rowCount);
			setTailCount(0);
			setNeedsOverflow(false);
			return;
		}
		if (measuredData.current !== data) {
			measuredData.current = data;
			overflowHeight.current = 0;
		}
		measure();
	}, [
		enabled,
		rowCount,
		data,
		measure,
		needsOverflow
	]);
	(0, react.useLayoutEffect)(() => {
		if (!enabled) return;
		const content = contentRef.current;
		if (!content) return;
		const observer = new ResizeObserver(measure);
		observer.observe(content);
		const grid = content.querySelector(":scope > [data-leaderboard-grid]");
		if (grid) observer.observe(grid);
		return () => observer.disconnect();
	}, [
		enabled,
		rowCount,
		measure
	]);
	return {
		contentRef,
		fittedCount: enabled ? fittedCount : rowCount,
		tailCount: enabled ? tailCount : 0,
		needsOverflow: enabled && needsOverflow,
		ordersRows,
		isMeasurable
	};
}
exports.SUBPIXEL_TOLERANCE = SUBPIXEL_TOLERANCE;
exports.useFittedRowCount = useFittedRowCount;

//# sourceMappingURL=use-fitted-row-count.cjs.map