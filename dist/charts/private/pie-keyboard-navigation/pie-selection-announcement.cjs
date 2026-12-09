let _wordpress_ui = require("@wordpress/ui");
const require_label_value_content = require("../../../components/tooltip/private/label-value-content.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/private/pie-keyboard-navigation/pie-selection-announcement.tsx
const PieSelectionAnnouncement = ({ data }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.VisuallyHidden, {
	role: "status",
	"aria-atomic": "true",
	children: data && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_label_value_content.LabelValueContent, { data })
});
exports.PieSelectionAnnouncement = PieSelectionAnnouncement;

//# sourceMappingURL=pie-selection-announcement.cjs.map