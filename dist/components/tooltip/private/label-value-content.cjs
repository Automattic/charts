let _automattic_number_formatters = require("@automattic/number-formatters");
let react_jsx_runtime = require("react/jsx-runtime");
// src/components/tooltip/private/label-value-content.tsx
const LabelValueContent = ({ data }) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
	data.label,
	": ",
	data.valueDisplay || (0, _automattic_number_formatters.formatNumber)(data.value)
] });
exports.LabelValueContent = LabelValueContent;

//# sourceMappingURL=label-value-content.cjs.map