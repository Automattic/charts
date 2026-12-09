import { DataPointDate, SeriesData } from "../../types.cjs";
import { RenderTooltipParams, XyChartTooltipProps } from "../../visx/types.cjs";
import { ReactNode } from "react";
export type FlattenedTooltipData = {
  datum: DataPointDate;
  seriesLabel: string;
  seriesIndex: number;
  dataPointIndex: number;
};
/** The XY chart tooltip that LineChart, AreaChart and BarChart render; place it inside a visx `XYChart`. */
interface XYChartTooltipProps extends Omit<XyChartTooltipProps<DataPointDate>, 'renderTooltip'> {
  renderTooltip?: (params: RenderTooltipParams<DataPointDate>) => ReactNode;
  selectedIndex?: number | undefined;
  tooltipRef?: (element: HTMLDivElement | null) => void;
  keyboardFocusedClassName?: string;
  /**
   * Flattened tooltip data prepared by parent component
   * Each index corresponds to one tooltip to show
   */
  tooltipData?: FlattenedTooltipData[];
  /**
   * For line charts: series data to show every series at the selected date
   * When provided, shows all series instead of individual tooltips
   */
  series?: SeriesData[];
  /**
   * Whether to combine tooltip information from multiple series into a single tooltip. This is useful for line charts.
   * Or to show individual tooltips for each series. This is useful for bar charts.
   */
  mode?: 'individual' | 'group';
}
export declare const XYChartTooltip: React.FC<XYChartTooltipProps>;
/** @deprecated Use `XYChartTooltip`. */
export declare const AccessibleTooltip: import("react").FC<XYChartTooltipProps>;
export {};