import { MonthCalendarHeatmapOptions, MonthCalendarHeatmapRange, MonthCalendarHeatmapResult } from "./types.cjs";
/**
 * Lay a day-keyed map out as one month calendar per month, weekdays across and
 * weeks down, for `HeatmapChart` with `columnGroups`.
 *
 * @param valueByDay - Value per `yyyy-MM-dd`. A missing day is `null`.
 * @param range      - The measured days; every month from `start`'s through `end`'s is drawn.
 * @param options    - Week start and label locale.
 * @return Columns and one group per month; empty for an invalid or reversed range.
 */
export declare const buildMonthCalendarHeatmapData: (valueByDay: Record<string, number | null>, range: MonthCalendarHeatmapRange, options?: MonthCalendarHeatmapOptions) => MonthCalendarHeatmapResult;