const require_runtime = require("../_virtual/_rolldown/runtime.cjs");
const require_index = require("../vendor/fast-deep-equal/index.cjs");
let react = require("react");
// src/hooks/use-deep-memo.ts
var import_fast_deep_equal = /* @__PURE__ */ require_runtime.__toESM(require_index.default, 1);
/**
* Custom hook to memoize a value using deep equality comparison.
* Prevents unnecessary re-renders when objects have the same content but different references.
*
* @param value - The value to memoize with deep equality comparison
* @return The memoized value that only changes when deeply different
*/
const useDeepMemo = (value) => {
	const ref = (0, react.useRef)(value);
	if (!(0, import_fast_deep_equal.default)(ref.current, value)) ref.current = value;
	return ref.current;
};
exports.useDeepMemo = useDeepMemo;

//# sourceMappingURL=use-deep-memo.cjs.map