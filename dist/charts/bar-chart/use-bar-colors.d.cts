import { BarChartLayout, SeriesData } from "../../types.cjs";
export type GetBarColors = (series: SeriesData[], options?: {
  layout?: BarChartLayout;
}) => string[];
/**
 * Reads the colors `BarChart` fills series with, so a custom tooltip or legend can match the bars.
 *
 * @return A function from series and a layout to each series' bar color, by index.
 */
export declare function useBarColors(): GetBarColors;