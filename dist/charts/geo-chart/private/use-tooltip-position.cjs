let react = require("react");
const require_bounded_tooltip = require("../../../components/tooltip/private/bounded-tooltip.cjs");
// src/charts/geo-chart/private/use-tooltip-position.ts
const TOOLTIP_CLASS = "google-visualization-tooltip";
const isTooltip = (node) => node instanceof HTMLElement && node.classList.contains(TOOLTIP_CLASS);
/**
* Moves Google's HTML tooltip to where the other chart tooltips sit, just off the cursor. Google places it about 30px away and has no option for it.
*
* @param containerRef - The element Google draws the chart into.
*/
function useTooltipPosition(containerRef) {
	(0, react.useEffect)(() => {
		const container = containerRef.current;
		if (!container || typeof MutationObserver === "undefined") return;
		let pointer = null;
		let clip = null;
		const ownStyles = /* @__PURE__ */ new WeakMap();
		const place = (tooltip) => {
			const parent = tooltip.offsetParent;
			if (!pointer || !parent) return;
			if (clip?.parent !== parent) clip = {
				parent,
				element: require_bounded_tooltip.findClippingAncestor(parent)
			};
			const parentRect = parent.getBoundingClientRect();
			const clipRect = clip.element?.getBoundingClientRect() ?? {
				left: 0,
				top: 0,
				right: window.innerWidth,
				bottom: window.innerHeight
			};
			const { x, y } = require_bounded_tooltip.getBoundedPosition({
				left: pointer.x - parentRect.left,
				top: pointer.y - parentRect.top,
				offsetLeft: 10,
				offsetTop: 10,
				box: {
					width: tooltip.offsetWidth,
					height: tooltip.offsetHeight
				},
				wrapper: {
					left: 0,
					top: 0,
					right: parentRect.width,
					bottom: parentRect.height
				},
				bounds: {
					left: clipRect.left - parentRect.left,
					top: clipRect.top - parentRect.top,
					right: clipRect.right - parentRect.left,
					bottom: clipRect.bottom - parentRect.top
				}
			});
			tooltip.style.left = `${x}px`;
			tooltip.style.top = `${y}px`;
			ownStyles.set(tooltip, tooltip.style.cssText);
		};
		const trackPointer = (event) => {
			pointer = {
				x: event.clientX,
				y: event.clientY
			};
		};
		const observer = new MutationObserver((records) => {
			const tooltips = /* @__PURE__ */ new Set();
			for (const record of records) {
				if (isTooltip(record.target)) tooltips.add(record.target);
				record.addedNodes.forEach((node) => isTooltip(node) && tooltips.add(node));
			}
			for (const tooltip of tooltips) if (ownStyles.get(tooltip) !== tooltip.style.cssText) place(tooltip);
		});
		container.addEventListener("mouseover", trackPointer, true);
		container.addEventListener("mousemove", trackPointer, true);
		observer.observe(container, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["style"]
		});
		return () => {
			container.removeEventListener("mouseover", trackPointer, true);
			container.removeEventListener("mousemove", trackPointer, true);
			observer.disconnect();
		};
	}, [containerRef]);
}
exports.useTooltipPosition = useTooltipPosition;

//# sourceMappingURL=use-tooltip-position.cjs.map