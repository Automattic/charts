// src/utils/is-safari.ts
const isSafari = () => {
	if (typeof navigator !== "undefined" && navigator.userAgent) return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
	return false;
};
export { isSafari };

//# sourceMappingURL=is-safari.js.map