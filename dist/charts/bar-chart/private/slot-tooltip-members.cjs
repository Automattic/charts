let _visx_xychart = require("@visx/xychart");
let react = require("react");
// src/charts/bar-chart/private/slot-tooltip-members.tsx
/**
* Fills the tooltip with every bar of the keyboard-selected category, and only those.
*
* The last member shown becomes the tooltip's nearest datum, so the caller lists the keyboard stop last.
*
* @param props         - Component props.
* @param props.members - The category's bars, the keyboard stop last.
* @return No visual content.
*/
function SlotTooltipMembers({ members }) {
	const { showTooltip, updateTooltip } = (0, react.useContext)(_visx_xychart.TooltipContext) ?? {};
	(0, react.useEffect)(() => {
		updateTooltip?.((state) => ({
			...state,
			tooltipData: void 0
		}));
		members.forEach((member) => showTooltip?.(member));
	}, [members]);
	return null;
}
exports.SlotTooltipMembers = SlotTooltipMembers;

//# sourceMappingURL=slot-tooltip-members.cjs.map