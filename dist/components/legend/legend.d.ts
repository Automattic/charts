import { BaseLegendItem, BaseLegendProps } from "./types.js";
export declare const Legend: import("react").ForwardRefExoticComponent<Omit<BaseLegendProps, "items"> & {
  items?: BaseLegendItem[];
  chartId?: string;
} & import("react").RefAttributes<HTMLDivElement>>;