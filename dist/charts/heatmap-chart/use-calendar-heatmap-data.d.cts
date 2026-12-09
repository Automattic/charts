import { CalendarHeatmapOptions, CalendarHeatmapResult } from "./types.cjs";
import { DataPointDate } from "../../types.cjs";
/**
 * `buildCalendarHeatmapData` with the locale and zone taken from
 * `GlobalChartsProvider` where the caller names neither.
 *
 * @param series  - Points to bucket. Held by reference, so a caller that rebuilds it each render defeats the memo.
 * @param options - As for `buildCalendarHeatmapData`; `locale` and `timeZone` win over the provider.
 * @return Columns and row labels for `HeatmapChart`.
 */
export declare const useCalendarHeatmapData: (series: DataPointDate[], options?: CalendarHeatmapOptions) => CalendarHeatmapResult;