import { GlobalChartsContextValue } from "./types.cjs";
import { ChartTheme } from "../../types.cjs";
import { FC, ReactNode } from "react";
export declare const GlobalChartsContext: import("react").Context<GlobalChartsContextValue>;
export interface GlobalChartsProviderProps {
  children: ReactNode;
  theme?: Partial<ChartTheme>;
  /**
   * BCP-47 language tag every date label is rendered in, e.g. `de-DE`.
   * Defaults to the viewer's browser locale.
   */
  locale?: string;
  /**
   * IANA time zone every date label is dated in, e.g. `Asia/Tokyo`.
   * Defaults to the viewer's browser time zone.
   */
  timeZone?: string;
}
export declare const GlobalChartsProvider: FC<GlobalChartsProviderProps>;