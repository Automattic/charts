// src/utils/is-safari.ts
const isSafari = () => {
	if (typeof navigator !== "undefined" && navigator.userAgent) return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
	return false;
};
exports.isSafari = isSafari;

//# sourceMappingURL=is-safari.cjs.map