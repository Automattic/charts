import { ResponsiveConfig } from "../private/with-responsive/with-responsive.js";
import "../private/with-responsive/index.js";
import { FC } from "react";
import { GeoChartProps } from "./types.js";
declare const GeoChartWithProvider: FC<GeoChartProps>;
declare const GeoChartResponsive: ({ resizeDebounceTime, maxWidth, aspectRatio, size, width, height, ...chartProps }: Omit<GeoChartProps, "height" | "size" | "width"> & {
  width?: number;
  height?: number;
  size?: number;
} & ResponsiveConfig) => import("react").JSX.Element;
export { GeoChartWithProvider as GeoChartUnresponsive, GeoChartResponsive as default };