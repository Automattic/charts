import { BaseLegendItem, BaseLegendProps } from "../../components/legend/types.cjs";
import { ResponsiveConfig } from "../private/with-responsive/with-responsive.cjs";
import "../../index.cjs";
import "../private/with-responsive/index.cjs";
import { FC } from "react";
import { LeaderboardChartProps } from "./types.cjs";
declare const LeaderboardChart: FC<LeaderboardChartProps> & {
  Legend: import("react").ForwardRefExoticComponent<Omit<BaseLegendProps, "items"> & {
    items?: BaseLegendItem[];
    chartId?: string;
  } & import("react").RefAttributes<HTMLDivElement>>;
};
declare const LeaderboardChartResponsive: (({ resizeDebounceTime, maxWidth, aspectRatio, size, width, height, ...chartProps }: Omit<LeaderboardChartProps, "height" | "size" | "width"> & {
  width?: number;
  height?: number;
  size?: number;
} & ResponsiveConfig) => import("react").JSX.Element) & {
  Legend: import("react").ForwardRefExoticComponent<Omit<BaseLegendProps, "items"> & {
    items?: BaseLegendItem[];
    chartId?: string;
  } & import("react").RefAttributes<HTMLDivElement>>;
};
export { LeaderboardChart as LeaderboardChartUnresponsive, LeaderboardChartResponsive as default };