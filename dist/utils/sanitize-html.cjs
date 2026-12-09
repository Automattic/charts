const require_runtime = require("../_virtual/_rolldown/runtime.cjs");
let dompurify = require("dompurify");
dompurify = require_runtime.__toESM(dompurify, 1);
// src/utils/sanitize-html.ts
/**
* External dependencies
*/
dompurify.default.addHook("afterSanitizeAttributes", (node) => {
	if (node.tagName === "A" && node.getAttribute("target") === "_blank") node.setAttribute("rel", "noopener noreferrer");
});
/**
* Sanitizes an HTML string using DOMPurify, allowing only safe formatting
* markup suitable for chart tooltip content.
*
* @param html - The HTML string to sanitize
* @return Sanitized HTML string safe for rendering
*/
function sanitizeHtml(html) {
	return dompurify.default.sanitize(html, {
		ALLOWED_TAGS: [
			"a",
			"b",
			"br",
			"div",
			"em",
			"i",
			"li",
			"ol",
			"p",
			"small",
			"span",
			"strong",
			"sub",
			"sup",
			"table",
			"tbody",
			"td",
			"th",
			"thead",
			"tr",
			"u",
			"ul"
		],
		ALLOWED_ATTR: [
			"class",
			"href",
			"target",
			"rel"
		]
	});
}
exports.sanitizeHtml = sanitizeHtml;

//# sourceMappingURL=sanitize-html.cjs.map