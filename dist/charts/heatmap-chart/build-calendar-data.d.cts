import { CalendarHeatmapOptions, CalendarHeatmapResult } from "./types.cjs";
import { DataPointDate } from "../../types.cjs";
/**
 * Lay a day-bucketed series out as calendar columns.
 *
 * @param series  - Points to bucket.
 * @param options - Grid shape, plus the locale and zone to read days in.
 * @return Columns and row labels for `HeatmapChart`.
 */
export declare const buildCalendarHeatmapData: (series: DataPointDate[], options?: CalendarHeatmapOptions) => CalendarHeatmapResult;