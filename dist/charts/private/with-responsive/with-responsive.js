import { useParentSize } from "@visx/responsive";
import clsx from "clsx";
import { useCallback, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "../../../hooks/use-isomorphic-layout-effect.js";
import { ChartScopeContext } from "../../../providers/chart-scope/chart-scope-context.js";
import { warnOnce } from "../../../utils/warn-once.js";
import with_responsive_module_default from "./with-responsive.module.scss.js";
import { jsx } from "react/jsx-runtime";
// src/charts/private/with-responsive/with-responsive.tsx
/**
* A higher-order component that provides responsive dimensions
* to the wrapped chart component using useParentSize from `@visx/responsive`.
*
* @param WrappedComponent         - The chart component to be wrapped.
* @param options                  - Options for the wrapper.
* @param options.waitForSize      - Whether to hold the chart back until the box is measured.
* @param options.derivesOwnHeight - Whether the chart has a height without the box providing one.
* @return A functional component that renders the wrapped component with responsive dimensions.
*/
function withResponsive(WrappedComponent, { waitForSize = true, derivesOwnHeight = false } = {}) {
	return function ResponsiveChart({ resizeDebounceTime = 300, maxWidth = 1200, aspectRatio, size, width, height, ...chartProps }) {
		const { parentRef, width: parentWidth, height: parentHeight } = useParentSize({
			debounceTime: resizeDebounceTime,
			enableDebounceLeadingCall: true
		});
		const hasAspectRatio = aspectRatio !== void 0 && aspectRatio > 0;
		const [scopeNode, setScopeNode] = useState(null);
		const wrapperRef = useRef(null);
		const setWrapperRef = useCallback((node) => {
			wrapperRef.current = node;
			setScopeNode(node);
			if (typeof parentRef === "function") parentRef(node);
			else if (parentRef) parentRef.current = node;
		}, [parentRef]);
		const [containedHeight, setContainedHeight] = useState(null);
		const availableWidth = parentWidth > 0 ? Math.min(parentWidth, width === void 0 ? maxWidth : 1e400) : width ?? 0;
		let boxWidth = availableWidth;
		let boxHeight;
		if (hasAspectRatio) {
			const derivedHeight = availableWidth * aspectRatio;
			if (containedHeight !== null && derivedHeight > containedHeight) {
				boxHeight = containedHeight;
				boxWidth = boxHeight / aspectRatio;
			} else boxHeight = derivedHeight;
		} else boxHeight = parentHeight > 0 ? parentHeight : height ?? 0;
		useIsomorphicLayoutEffect(() => {
			if (!hasAspectRatio) {
				if (containedHeight !== null) setContainedHeight(null);
				return;
			}
			const available = wrapperRef.current?.clientHeight ?? 0;
			const derivedHeight = availableWidth * aspectRatio;
			if (containedHeight === null) {
				if (available > 0 && derivedHeight > available + 1) setContainedHeight(available);
			} else if (available >= derivedHeight - 1) setContainedHeight(null);
			else if (Math.abs(available - containedHeight) > 1) setContainedHeight(available);
		}, [
			hasAspectRatio,
			availableWidth,
			aspectRatio,
			containedHeight,
			parentHeight
		]);
		const isMeasured = parentWidth > 0;
		const hasDimensions = size !== void 0 && size > 0 || boxWidth > 0 && (boxHeight > 0 || isMeasured);
		const hasBeenSized = useRef(!waitForSize);
		hasBeenSized.current = hasBeenSized.current || hasDimensions;
		if (waitForSize && !derivesOwnHeight && isMeasured && boxHeight === 0) warnOnce("with-responsive:no-height", "A chart takes its height from its parent, and this parent has no height of its own, so the chart has none to draw in. Give the parent a height, or pass the chart an aspectRatio or an explicit height.");
		const [hasNoSizeToWaitFor, setHasNoSizeToWaitFor] = useState(false);
		useIsomorphicLayoutEffect(() => {
			if (hasBeenSized.current || hasNoSizeToWaitFor) return;
			const node = wrapperRef.current;
			if (node && node.getClientRects().length > 0 && node.clientWidth === 0) {
				warnOnce("with-responsive:no-width", "A chart takes its width from its parent, and this parent takes its width from its contents, so neither can resolve. Give the parent a width, or pass the chart an explicit width.");
				setHasNoSizeToWaitFor(true);
			}
		});
		const wrappedComponent = hasBeenSized.current || hasNoSizeToWaitFor ? /* @__PURE__ */ jsx(WrappedComponent, {
			width: boxWidth,
			height: boxHeight,
			size,
			...chartProps
		}) : null;
		return /* @__PURE__ */ jsx("div", {
			ref: setWrapperRef,
			className: clsx(with_responsive_module_default.container, hasAspectRatio && with_responsive_module_default.isContained),
			style: {
				...width !== void 0 ? { width } : null,
				...height !== void 0 ? { height } : null
			},
			children: /* @__PURE__ */ jsx(ChartScopeContext.Provider, {
				value: scopeNode,
				children: hasAspectRatio ? /* @__PURE__ */ jsx("div", {
					className: with_responsive_module_default.content,
					style: {
						width: boxWidth,
						height: boxHeight
					},
					children: wrappedComponent
				}) : wrappedComponent
			})
		});
	};
}
export { withResponsive };

//# sourceMappingURL=with-responsive.js.map