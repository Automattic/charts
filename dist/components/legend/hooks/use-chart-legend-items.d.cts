import { DataPointDate, DataPointPercentageCalculated, LegendShape, SeriesChartLegendConfig, SeriesData } from "../../../types.cjs";
import "../../../utils/index.cjs";
import { LegendValueDisplay } from "../../../utils/format-data-point-value.cjs";
import { BaseLegendItem } from "../types.cjs";
import { GlyphProps } from "@visx/xychart";
import { ReactNode } from "react";
export interface ChartLegendOptions {
  withGlyph?: boolean;
  glyphSize?: number;
  renderGlyph?: <Datum extends object>(props: GlyphProps<Datum>) => ReactNode;
  showValues?: boolean;
  legendValueDisplay?: LegendValueDisplay;
  legendShape?: LegendShape<SeriesData[], number>;
  /**
   * Collapse series that share a `group` into a single legend item, labelled by the group's
   * primary series. Off by default, so every series gets its own item.
   */
  collapseGroups?: boolean;
  /**
   * Append a static item explaining the comparison overlay whenever a series has
   * `options.type === 'comparison'`. Skipped when that series already has its own
   * item. Pass a string to replace the default label.
   */
  comparisonItem?: SeriesChartLegendConfig['comparisonItem'];
  /** One static item per comparison series instead; see `SeriesChartLegendConfig`. */
  comparisonSeriesItems?: SeriesChartLegendConfig['comparisonSeriesItems'];
  /** Each series' swatch color, by index, in place of its series color. */
  seriesColors?: string[];
}
/**
 * Hook to transform chart data into legend items
 * @param data        - The chart data to transform
 * @param options     - Configuration options for legend generation
 * @param legendShape - The shape type for legend items (string literal or React component)
 * @return Array of legend items ready for display
 */
export declare function useChartLegendItems<T extends SeriesData[] | DataPointDate[] | DataPointPercentageCalculated[]>(data: T, options?: ChartLegendOptions, legendShape?: LegendShape<SeriesData[], number>): BaseLegendItem[];
export type { LegendValueDisplay };