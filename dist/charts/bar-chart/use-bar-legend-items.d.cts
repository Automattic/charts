import { ChartLegendOptions } from "../../components/legend/hooks/use-chart-legend-items.cjs";
import { BaseLegendItem } from "../../components/legend/types.cjs";
import { BarChartLayout, LegendShape, SeriesData } from "../../types.cjs";
export type BarLegendOptions = Omit<ChartLegendOptions, 'seriesColors'> & {
  /** The layout the bars are drawn in. Unset, the items are the chart legend's own. */
  layout?: BarChartLayout;
};
/**
 * Builds legend items that match `BarChart`'s bars in a layout, for a custom legend or a chart's own.
 *
 * @param allData     - The chart's series; those the layout does not draw get no item.
 * @param options     - The legend options, and the layout the bars are drawn in.
 * @param legendShape - The shape of the legend swatches.
 * @return The legend items.
 */
export declare function useBarLegendItems(allData: SeriesData[], options?: BarLegendOptions, legendShape?: LegendShape<SeriesData[], number>): BaseLegendItem[];