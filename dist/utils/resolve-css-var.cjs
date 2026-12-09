// src/utils/resolve-css-var.ts
/**
* Pattern for valid CSS custom property names (e.g., '--my-color', '--jp-gray-10')
*/
const CSS_VAR_NAME_PATTERN = /^--[\w-]+$/;
/**
* Resolves a CSS custom property (variable) to its computed value.
* Handles multiple formats:
* - Plain variable names: '--my-color'
* - CSS var() syntax: 'var(--my-color)'
* - CSS var() with fallback: 'var(--my-color, #ffffff)'
* - Regular values (returned as-is): '#ffffff', 'red'
*
* @param value   - A CSS variable name, var() expression, or regular value
* @param element - Optional DOM element to resolve the variable from (defaults to document.documentElement)
* @return The resolved value, fallback value, or null if unresolvable
*/
const resolveCssVariable = (value, element) => createCssVariableResolver(element)(value);
/**
* Builds a resolver that reads every value from one `getComputedStyle` snapshot.
*
* `getComputedStyle` is the expensive half of resolving a token: each call can force the browser to flush pending style, and a chart theme resolves five roles at once. Taking the snapshot once per build turns that into a single query. The reads that share a snapshot happen synchronously inside one memo body, so no style change can land between them — the resolver is single-pass by design and is not meant to be held across renders.
*
* @param element - The element to resolve against, or null/undefined for the document root.
* @return A resolver that resolves each value exactly as `resolveCssVariable` does.
*/
function createCssVariableResolver(element) {
	let styles = null;
	const getStyles = () => {
		if (!styles) styles = computedStyleFor(element);
		return styles;
	};
	return (value) => {
		if (!value) return null;
		if (value.startsWith("var(") && value.endsWith(")")) {
			const parsed = parseVarExpression(value);
			if (parsed) return readCustomProperty(parsed.varName, getStyles()) || parsed.fallback;
		}
		if (value.startsWith("--")) return readCustomProperty(value, getStyles());
		return value;
	};
}
/**
* Parses a var() expression into its variable name and optional fallback.
* Uses string manipulation instead of complex regex to avoid ReDoS.
*
* @param expr - A var() expression like 'var(--name)' or 'var(--name, fallback)'
* @return Parsed result or null if invalid
*/
function parseVarExpression(expr) {
	const inner = expr.slice(4, -1).trim();
	if (!inner.startsWith("--")) return null;
	const commaIndex = inner.indexOf(",");
	if (commaIndex === -1) {
		const varName = inner.trim();
		if (!CSS_VAR_NAME_PATTERN.test(varName)) return null;
		return {
			varName,
			fallback: null
		};
	}
	const varName = inner.slice(0, commaIndex).trim();
	if (!CSS_VAR_NAME_PATTERN.test(varName)) return null;
	return {
		varName,
		fallback: inner.slice(commaIndex + 1).trim() || null
	};
}
/**
* Takes one computed-style snapshot, or null where there is nothing to read (SSR, or a detached element).
*
* @param element - The element to read from, or null/undefined for the document root.
* @return The computed styles, or null.
*/
function computedStyleFor(element) {
	if (typeof window === "undefined" || typeof document === "undefined") return null;
	try {
		return getComputedStyle(element || document.documentElement);
	} catch {
		return null;
	}
}
/**
* Reads one custom property from a computed-style snapshot.
*
* @param varName - A CSS variable name like '--my-color'
* @param styles  - The snapshot to read from, or null
* @return The computed value or null
*/
function readCustomProperty(varName, styles) {
	if (!styles) return null;
	try {
		return styles.getPropertyValue(varName).trim() || null;
	} catch {
		return null;
	}
}
exports.createCssVariableResolver = createCssVariableResolver;
exports.resolveCssVariable = resolveCssVariable;

//# sourceMappingURL=resolve-css-var.cjs.map