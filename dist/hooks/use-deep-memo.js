import { __toESM } from "../_virtual/_rolldown/runtime.js";
import { require_fast_deep_equal } from "../vendor/fast-deep-equal/index.js";
import { useRef } from "react";
// src/hooks/use-deep-memo.ts
var import_fast_deep_equal = /* @__PURE__ */ __toESM(require_fast_deep_equal(), 1);
/**
* Custom hook to memoize a value using deep equality comparison.
* Prevents unnecessary re-renders when objects have the same content but different references.
*
* @param value - The value to memoize with deep equality comparison
* @return The memoized value that only changes when deeply different
*/
const useDeepMemo = (value) => {
	const ref = useRef(value);
	if (!(0, import_fast_deep_equal.default)(ref.current, value)) ref.current = value;
	return ref.current;
};
export { useDeepMemo };

//# sourceMappingURL=use-deep-memo.js.map