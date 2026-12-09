import { useCallback, useRef, useState } from "react";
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
	const [isTruncated, setIsTruncated] = useState(false);
	const observerRef = useRef(null);
	return [useCallback((node) => {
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
export { useTextTruncation };

//# sourceMappingURL=use-text-truncation.js.map