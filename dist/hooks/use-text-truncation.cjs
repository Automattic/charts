let react = require("react");
// src/hooks/use-text-truncation.ts
/**
* Hook to detect if text content is truncated within its container.
* Uses ResizeObserver to dynamically track changes in element size.
*
* @param enabled - Whether truncation detection should be active. Defaults to true.
* @return A tuple containing:
* - [0] refCallback: Function to attach to the text element as a ref
* - [1] isTruncated: Boolean indicating if the text is currently truncated
*
* @example
* ```tsx
* const [textRef, isTruncated] = useTextTruncation(true);
*
* return (
*   <span ref={textRef} title={isTruncated ? fullText : undefined}>
*     {text}
*   </span>
* );
* ```
*/
function useTextTruncation(enabled = true) {
	const [isTruncated, setIsTruncated] = (0, react.useState)(false);
	const observerRef = (0, react.useRef)(null);
	return [(0, react.useCallback)((node) => {
		if (observerRef.current) {
			observerRef.current.disconnect();
			observerRef.current = null;
		}
		if (node && enabled) {
			const checkTruncation = () => {
				const truncated = node.scrollWidth > node.clientWidth;
				setIsTruncated(truncated);
			};
			checkTruncation();
			const resizeObserver = new ResizeObserver(checkTruncation);
			resizeObserver.observe(node);
			observerRef.current = resizeObserver;
		} else setIsTruncated(false);
	}, [enabled]), isTruncated];
}
exports.useTextTruncation = useTextTruncation;

//# sourceMappingURL=use-text-truncation.cjs.map