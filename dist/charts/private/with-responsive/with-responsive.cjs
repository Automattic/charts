const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let _visx_responsive = require("@visx/responsive");
let clsx = require("clsx");
let react = require("react");
const require_use_isomorphic_layout_effect = require("../../../hooks/use-isomorphic-layout-effect.cjs");
const require_chart_scope_context = require("../../../providers/chart-scope/chart-scope-context.cjs");
const require_warn_once = require("../../../utils/warn-once.cjs");
const require_with_responsive_module = require("./with-responsive.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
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
		const { parentRef, width: parentWidth, height: parentHeight } = (0, _visx_responsive.useParentSize)({
			debounceTime: resizeDebounceTime,
			enableDebounceLeadingCall: true
		});
		const hasAspectRatio = aspectRatio !== void 0 && aspectRatio > 0;
		const [scopeNode, setScopeNode] = (0, react.useState)(null);
		const wrapperRef = (0, react.useRef)(null);
		const setWrapperRef = (0, react.useCallback)((node) => {
			wrapperRef.current = node;
			setScopeNode(node);
			if (typeof parentRef === "function") parentRef(node);
			else if (parentRef) parentRef.current = node;
		}, [parentRef]);
		const [containedHeight, setContainedHeight] = (0, react.useState)(null);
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
		require_use_isomorphic_layout_effect.useIsomorphicLayoutEffect(() => {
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
		const hasBeenSized = (0, react.useRef)(!waitForSize);
		hasBeenSized.current = hasBeenSized.current || hasDimensions;
		if (waitForSize && !derivesOwnHeight && isMeasured && boxHeight === 0) require_warn_once.warnOnce("with-responsive:no-height", "A chart takes its height from its parent, and this parent has no height of its own, so the chart has none to draw in. Give the parent a height, or pass the chart an aspectRatio or an explicit height.");
		const [hasNoSizeToWaitFor, setHasNoSizeToWaitFor] = (0, react.useState)(false);
		require_use_isomorphic_layout_effect.useIsomorphicLayoutEffect(() => {
			if (hasBeenSized.current || hasNoSizeToWaitFor) return;
			const node = wrapperRef.current;
			if (node && node.getClientRects().length > 0 && node.clientWidth === 0) {
				require_warn_once.warnOnce("with-responsive:no-width", "A chart takes its width from its parent, and this parent takes its width from its contents, so neither can resolve. Give the parent a width, or pass the chart an explicit width.");
				setHasNoSizeToWaitFor(true);
			}
		});
		const wrappedComponent = hasBeenSized.current || hasNoSizeToWaitFor ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WrappedComponent, {
			width: boxWidth,
			height: boxHeight,
			size,
			...chartProps
		}) : null;
		return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			ref: setWrapperRef,
			className: (0, clsx.default)(require_with_responsive_module.container, hasAspectRatio && require_with_responsive_module.isContained),
			style: {
				...width !== void 0 ? { width } : null,
				...height !== void 0 ? { height } : null
			},
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_scope_context.ChartScopeContext.Provider, {
				value: scopeNode,
				children: hasAspectRatio ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: require_with_responsive_module.content,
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
exports.withResponsive = withResponsive;

//# sourceMappingURL=with-responsive.cjs.map