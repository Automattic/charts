import "../private/with-responsive/index.cjs";
import { ResponsiveConfig } from "../private/with-responsive/with-responsive.cjs";
import { TextProps } from "@visx/text";
import "../../index.cjs";
import { BarChartProps } from "../bar-chart/types.cjs";
import { ScaleOptions, SeriesData } from "../../types.cjs";
import "../bar-chart/bar-chart.cjs";
import { ComponentType, FC } from "react";
export interface BarListChartProps extends Exclude<BarChartProps, 'orientation' | 'size' | 'gridVisibility'> {
  /** Bar lists are always horizontal, and horizontal bars ignore `compactWhenShort`. */
  compactWhenShort?: never;
  options?: {
    /**
     * Scale for the y axis. Exclude the type property.
     */
    yScale: Omit<ScaleOptions, 'type'>;
    /**
     * Scale for the x axis. Exclude the type property.
     */
    xScale: Omit<ScaleOptions, 'type'>;
    /**
     * Formatter for the label.
     */
    labelFormatter?: (value: string) => string;
    /**
     * Formatter for the value.
     */
    valueFormatter?: (value: number) => string;
    /**
     * y offset of the label and value. Default is based on the number of series, automatically computed.
     */
    yOffset?: number;
    /**
     * x position of the label.
     */
    labelPosition?: number;
    /**
     * x position of the value.
     */
    valuePosition?: number;
    /**
     * Custom render function for the label.
     */
    labelComponent?: ComponentType<RenderLabelProps>;
    /**
     * Custom render function for the value.
     */
    valueComponent?: ComponentType<RenderValueProps>;
  };
}
export interface RenderLabelProps {
  textProps: TextProps;
  x: number;
  y: number;
  label: string;
  formatter: (value: string) => string;
}
export interface RenderValueProps {
  textProps: TextProps;
  x: number;
  y: number;
  value: number;
  /**
   * Original data
   */
  data: SeriesData[];
  /**
   * Index of the data point
   */
  index: number;
  formatter: (value: number) => string;
}
declare const BarListChart: FC<BarListChartProps>;
declare const BarListChartResponsive: ({ resizeDebounceTime, maxWidth, aspectRatio, size, width, height, ...chartProps }: Omit<BarListChartProps, "height" | "size" | "width"> & {
  width?: number;
  height?: number;
  size?: number;
} & ResponsiveConfig) => import("react").JSX.Element;
export { BarListChart as BarListChartUnresponsive, BarListChartResponsive as default };