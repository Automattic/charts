let react = require("react");
const require_tooltip_box = require("../tooltip-box.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
const POINTER_HEIGHT = 6;
const clamp = (position, min, max, size) => Math.min(Math.max(Math.round(position), Math.ceil(min)), Math.max(Math.ceil(min), Math.floor(max - size)));
const isClipping = (element) => {
	const { overflow, overflowX, overflowY } = getComputedStyle(element);
	return [
		overflow,
		overflowX,
		overflowY
	].some((value) => value && value !== "visible");
};
const findLayoutParent = (node) => {
	let element = node.parentElement;
	while (element && getComputedStyle(element).display === "contents") element = element.parentElement;
	return element;
};
const findClippingAncestor = (wrapper) => {
	let element = wrapper.parentElement;
	while (element && element !== document.body) {
		if (isClipping(element)) return element;
		element = element.parentElement;
	}
	return null;
};
/**
* Where the box goes, in wrapper coordinates. Automatic placement flips to
* the side that clips less, then clamps inside `bounds`; below-axis placement
* is centered on the anchor and clamped horizontally; beside placement preserves
* the anchor's y and only flips horizontally before bounds clamping.
*
* The flip measures against the visible part of the wrapper, its intersection
* with `bounds`. Only the clamp is bound by the page: a box that fits inside the
* chart on one side stays there, so it does not reach past the chart into
* siblings that paint over it.
*
* @param params            - Anchor, offsets, the box size and the rects to keep inside.
* @param params.left       - Anchor x, in wrapper coordinates.
* @param params.top        - Anchor y, in wrapper coordinates.
* @param params.offsetLeft - Gap between the anchor and the box, horizontally.
* @param params.offsetTop  - Gap between the anchor and the box, vertically.
* @param params.box        - Rendered size of the box.
* @param params.wrapper    - The wrapper's own edges, in wrapper coordinates.
* @param params.placement  - Below-axis, beside without vertical flipping, or automatic flipping.
* @param params.bounds     - Edges the box must keep inside, in wrapper coordinates.
* @return The box's top-left corner; fixed placement preserves the axis's subpixel y.
*/
const getBoundedPosition = ({ left, top, offsetLeft, offsetTop, box, wrapper, bounds, placement = "auto" }) => {
	if (placement === "below-axis") return {
		x: clamp(left - box.width / 2, bounds.left, bounds.right, box.width),
		y: top + POINTER_HEIGHT
	};
	const fit = {
		left: Math.max(wrapper.left, bounds.left),
		top: Math.max(wrapper.top, bounds.top),
		right: Math.min(wrapper.right, bounds.right),
		bottom: Math.min(wrapper.bottom, bounds.bottom)
	};
	const rightX = left + offsetLeft;
	const leftX = left - offsetLeft - box.width;
	const rightOverflow = rightX + box.width - fit.right;
	const leftOverflow = fit.left - leftX;
	const x = rightOverflow > 0 && rightOverflow > leftOverflow ? leftX : rightX;
	const downY = top + offsetTop;
	const upY = top - offsetTop - box.height;
	const downOverflow = downY + box.height - fit.bottom;
	const upOverflow = fit.top - upY;
	let y = top;
	if (placement !== "beside") y = downOverflow > 0 && downOverflow > upOverflow ? upY : downY;
	return {
		x: clamp(x, bounds.left, bounds.right, box.width),
		y: clamp(y, bounds.top, bounds.bottom, box.height)
	};
};
/**
* A `TooltipBox`, positioned like visx's `TooltipWithBounds` but kept inside the
* nearest clipping ancestor — or the viewport when there is none — rather than
* inside its own parent. Rendered in-tree, a tooltip's parent is the chart
* wrapper, which is often narrower than the box; measuring against the parent
* alone would let the box spill into an `overflow: hidden` card and be cut off.
*
* Re-measures on every render, so a box whose content changes width between
* two hovers is placed for its current size.
*
* @param props            - `TooltipBox` props plus placement.
* @param props.left       - Anchor x, in wrapper coordinates.
* @param props.top        - Anchor y, in wrapper coordinates.
* @param props.offsetLeft - Gap between the anchor and the box, horizontally.
* @param props.offsetTop  - Gap between the anchor and the box, vertically.
* @param props.style      - Inline overrides on the surface; ignored when `unstyled`.
* @param props.unstyled   - Drop the surface and `style`, leaving the box bare.
* @param props.className  - Extra classes beside the surface.
* @param props.children   - Box content.
* @param props.placement  - Below-axis, beside without vertical flipping, or automatic flipping.
* @return The tooltip box.
*/
const BoundedTooltip = ({ left = 0, top = 0, offsetLeft = 10, offsetTop = 10, style, unstyled = false, className, children, placement = "auto", ...rest }) => {
	const nodeRef = (0, react.useRef)(null);
	const clipRef = (0, react.useRef)(null);
	const [position, setPosition] = (0, react.useState)(null);
	const inputs = [
		left,
		top,
		offsetLeft,
		offsetTop,
		children,
		placement
	];
	const placed = position && position.inputs.every((input, index) => Object.is(input, inputs[index])) ? position : null;
	(0, react.useLayoutEffect)(() => {
		const node = nodeRef.current;
		const wrapper = node && findLayoutParent(node);
		if (!node || !wrapper) return;
		if (clipRef.current?.wrapper !== wrapper) clipRef.current = {
			wrapper,
			clip: findClippingAncestor(wrapper)
		};
		const own = node.getBoundingClientRect();
		const wrapperRect = wrapper.getBoundingClientRect();
		const clipRect = clipRef.current.clip?.getBoundingClientRect() ?? {
			left: 0,
			top: 0,
			right: window.innerWidth,
			bottom: window.innerHeight
		};
		const next = getBoundedPosition({
			left,
			top,
			offsetLeft,
			offsetTop,
			placement,
			box: {
				width: own.width,
				height: own.height
			},
			wrapper: {
				left: 0,
				top: 0,
				right: wrapperRect.width,
				bottom: wrapperRect.height
			},
			bounds: {
				left: clipRect.left - wrapperRect.left,
				top: clipRect.top - wrapperRect.top,
				right: clipRect.right - wrapperRect.left,
				bottom: clipRect.bottom - wrapperRect.top
			}
		});
		setPosition({
			...next,
			inputs: [
				left,
				top,
				offsetLeft,
				offsetTop,
				children,
				placement
			]
		});
	}, [
		left,
		top,
		offsetLeft,
		offsetTop,
		children,
		placement
	]);
	const x = placed?.x ?? 0;
	const y = placed?.y ?? 0;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(require_tooltip_box.TooltipBox, {
		ref: nodeRef,
		role: "presentation",
		unstyled,
		className,
		style: {
			position: "absolute",
			left: 0,
			top: 0,
			transform: `translate(${x}px, ${y}px)`,
			...!placed && { visibility: "hidden" },
			...!unstyled && style
		},
		...rest,
		children: [placement === "below-axis" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			style: {
				position: "absolute",
				left: left - x - POINTER_HEIGHT,
				top: -6,
				width: 12,
				height: 7,
				background: "inherit",
				clipPath: `polygon(50% 0, 100% ${POINTER_HEIGHT}px, 100% 100%, 0 100%, 0 ${POINTER_HEIGHT}px)`,
				pointerEvents: "none"
			}
		}), children]
	});
};
exports.BoundedTooltip = BoundedTooltip;
exports.findClippingAncestor = findClippingAncestor;
exports.getBoundedPosition = getBoundedPosition;

//# sourceMappingURL=bounded-tooltip.cjs.map