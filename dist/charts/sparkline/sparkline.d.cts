import { ResponsiveConfig } from "../private/with-responsive/with-responsive.cjs";
import "../private/with-responsive/index.cjs";
import { SparklineProps } from "./types.cjs";
/**
 * Sparkline - A minimal line chart for inline data visualization.
 *
 * Sparklines are compact charts designed to be embedded inline with text or
 * displayed in small spaces like table cells or dashboards. They show trends
 * without axes, labels, or other chart chrome.
 *
 * This component is built on top of LineChart with preconfigured settings
 * for minimal display (no axes, grid, tooltips, or legend).
 */
declare const SparklineUnresponsive: import("react").ForwardRefExoticComponent<SparklineProps & import("react").RefAttributes<HTMLDivElement>>;
/**
 * Responsive Sparkline chart component
 */
declare const Sparkline: ({ resizeDebounceTime, maxWidth, aspectRatio, size, width, height, ...chartProps }: Omit<SparklineProps, "height" | "size" | "width"> & {
  width?: number;
  height?: number;
  size?: number;
} & ResponsiveConfig) => import("react").JSX.Element;
export { SparklineUnresponsive, Sparkline as default };