import { VisuallyHidden } from "@wordpress/ui";
import { LabelValueContent } from "../../../components/tooltip/private/label-value-content.js";
import { jsx } from "react/jsx-runtime";
// src/charts/private/pie-keyboard-navigation/pie-selection-announcement.tsx
const PieSelectionAnnouncement = ({ data }) => /* @__PURE__ */ jsx(VisuallyHidden, {
	role: "status",
	"aria-atomic": "true",
	children: data && /* @__PURE__ */ jsx(LabelValueContent, { data })
});
export { PieSelectionAnnouncement };

//# sourceMappingURL=pie-selection-announcement.js.map