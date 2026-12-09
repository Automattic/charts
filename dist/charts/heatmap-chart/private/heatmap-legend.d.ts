import { FC } from "react";
export interface HeatmapLegendProps {
  /**
   * Number of color swatches in the scale, not counting the empty-cell swatch.
   * Default 5. Under the `buckets` and `log` scales a cell paints on exactly
   * those five steps, so the legend keeps them and a different count here is
   * ignored with a warning. The `linear` scale is continuous, so there the
   * count is free.
   */
  steps?: number;
  /**
   * `swatches` spaces the steps out as cell-sized squares; `bar` joins them
   * into one continuous band with rounded ends. Default `swatches`.
   */
  variant?: 'swatches' | 'bar';
  lessLabel?: string;
  moreLabel?: string;
}
export declare const HeatmapLegend: FC<HeatmapLegendProps>;