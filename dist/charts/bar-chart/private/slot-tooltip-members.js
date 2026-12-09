import { TooltipContext } from "@visx/xychart";
import { useContext, useEffect } from "react";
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
	const { showTooltip, updateTooltip } = useContext(TooltipContext) ?? {};
	useEffect(() => {
		updateTooltip?.((state) => ({
			...state,
			tooltipData: void 0
		}));
		members.forEach((member) => showTooltip?.(member));
	}, [members]);
	return null;
}
export { SlotTooltipMembers };

//# sourceMappingURL=slot-tooltip-members.js.map