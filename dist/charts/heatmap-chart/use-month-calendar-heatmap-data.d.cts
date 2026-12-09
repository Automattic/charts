import { MonthCalendarHeatmapOptions, MonthCalendarHeatmapRange, MonthCalendarHeatmapResult } from "./types.cjs";
/**
 * `buildMonthCalendarHeatmapData` with the locale taken from `GlobalChartsProvider`
 * where the caller names none.
 *
 * @param valueByDay - Value per `yyyy-MM-dd`. Held by reference, so a caller that rebuilds it each render defeats the memo.
 * @param range      - As for `buildMonthCalendarHeatmapData`.
 * @param options    - As for `buildMonthCalendarHeatmapData`; `locale` wins over the provider.
 * @return Columns and groups for `HeatmapChart`.
 */
export declare const useMonthCalendarHeatmapData: (valueByDay: Record<string, number | null>, range: MonthCalendarHeatmapRange, options?: MonthCalendarHeatmapOptions) => MonthCalendarHeatmapResult;