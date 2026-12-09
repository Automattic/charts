import { HTMLAttributes } from "react";
type TooltipBoxProps = HTMLAttributes<HTMLDivElement> & {
  /** Drop the chart surface, scope class and dark theme, leaving a bare box. */
  unstyled?: boolean;
};
/**
 * The chart tooltip box: the dark surface every chart tooltip draws. It does not position itself; place it with `style` or a wrapper.
 *
 * @param props          - Div attributes, plus `unstyled`.
 * @param props.unstyled - Drop the surface, scope class and theme.
 * @param ref            - Forwarded to the box element.
 * @return The tooltip box.
 */
export declare const TooltipBox: import("react").ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & {
  /** Drop the chart surface, scope class and dark theme, leaving a bare box. */
  unstyled?: boolean;
} & import("react").RefAttributes<HTMLDivElement>>;
export type { TooltipBoxProps };