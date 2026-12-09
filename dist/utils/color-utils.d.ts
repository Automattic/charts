/**
 * Check if a value is a valid 6-digit hex color
 * @param hex - The value to check
 * @return true if valid hex color format (e.g., '#ff0000')
 */
export declare const isValidHexColor: (hex: unknown) => hex is string;
/**
 * Validate hex color format, throwing descriptive errors if invalid
 * @param  hex - The hex color string to validate
 * @throws {Error} if hex string is malformed
 */
export declare const validateHexColor: (hex: unknown) => void;
/**
 * Convert hex color to rgba with specified opacity.
 * This is genuinely reusable across chart components.
 * @param  hex   - The hex color string (e.g., '#ff0000')
 * @param  alpha - The opacity value. Values outside the [0, 1] range will be clamped by the underlying d3 color library.
 * @return The rgba color string (e.g., 'rgba(255, 0, 0, 0.5)')
 * @throws {Error} if hex string is malformed or alpha is not a valid number
 */
export declare const hexToRgba: (hex: string, alpha: number) => string;
/**
 * Weighted Euclidean distance between two HSL colors.
 *
 * @deprecated Not perceptual and blind to color vision deficiency, so charts no longer use it; it will be removed in a future major version.
 * @param      hsl1 - first color in HSL format [h, s, l]
 * @param      hsl2 - second color in HSL format [h, s, l]
 * @return distance value (0-100+, lower means more similar)
 */
export declare const getColorDistance: (hsl1: [number, number, number], hsl2: [number, number, number]) => number;
/**
 * Parse an HSL string like 'hsl(120, 50%, 50%)' into an HSL tuple.
 *
 * @param hslString - HSL color string
 * @return HSL tuple [h, s, l] or null if invalid
 */
export declare const parseHslString: (hslString: string) => [number, number, number] | null;
/**
 * Normalize any CSS color value to a hex color string.
 * Handles hex, HSL, HSLA, RGB, RGBA, named CSS colors, and CSS variables.
 *
 * @param color      - Any CSS color value
 * @param element    - Optional DOM element for resolving CSS variables
 * @param resolveCss - Function to resolve CSS variables (injected for testability)
 * @param _depth     - Internal recursion depth counter to prevent infinite loops
 * @return hex color string, or the original value if conversion fails
 */
export declare const normalizeColorToHex: (color: string, element?: HTMLElement | null, resolveCss?: (value: string, el?: HTMLElement | null) => string | null, _depth?: number) => string;
/**
 * Lighten a hex color by blending it with white.
 * Useful for creating color gradients or lighter variants.
 *
 * @param  hex   - Hex color string (e.g., '#98C8DF')
 * @param  blend - Blend amount with white (0 = original color, 1 = white)
 * @return Lightened hex color string (e.g., '#cce4ef')
 * @throws {Error} if hex string is malformed
 */
export declare const lightenHexColor: (hex: string, blend: number) => string;
/**
 * Blend one hex color toward another, per-channel in sRGB.
 *
 * @param  fromHex - Starting hex color, returned when blend is 0
 * @param  toHex   - Target hex color, returned when blend is 1
 * @param  blend   - Amount toward toHex, clamped to [0, 1]
 * @return Blended hex color string
 * @throws {Error} if either hex string is malformed
 */
export declare const mixHexColors: (fromHex: string, toHex: string, blend: number) => string;
/**
 * WCAG relative luminance of a hex color (0 = black, 1 = white).
 *
 * @param  hex - Hex color string (e.g., '#98C8DF')
 * @return Relative luminance in the range [0, 1]
 * @throws {Error} if hex string is malformed
 */
export declare const relativeLuminance: (hex: string) => number;
/**
 * Whether light text reads better than dark text on the given background, using the W3C
 * luminance threshold (0.179) that maximizes contrast against black vs white.
 *
 * @deprecated Assumes black and white text, so it ignores label role overrides and cannot guarantee AA; charts no longer use it, and it will be removed in a future major version.
 * @param      backgroundHex - Hex background color
 * @return true if light text should be used; false (dark text) for malformed colors
 */
export declare const prefersLightText: (backgroundHex: string) => boolean;