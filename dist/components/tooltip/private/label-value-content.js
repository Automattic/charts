import { formatNumber } from "@automattic/number-formatters";
import { Fragment, jsxs } from "react/jsx-runtime";
// src/components/tooltip/private/label-value-content.tsx
const LabelValueContent = ({ data }) => /* @__PURE__ */ jsxs(Fragment, { children: [
	data.label,
	": ",
	data.valueDisplay || formatNumber(data.value)
] });
export { LabelValueContent };

//# sourceMappingURL=label-value-content.js.map