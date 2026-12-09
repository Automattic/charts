import { CompleteChartTheme } from "../../types.cjs";
/**
 * Default theme configuration: the shape and spacing a consumer can override.
 *
 * For a color, set the matching `--a8c-charts-color-*` role in CSS instead; the `var()`
 * chains that deliver those live in `private/catalog-pointers.ts`.
 */
declare const defaultTheme: CompleteChartTheme;
export { defaultTheme };