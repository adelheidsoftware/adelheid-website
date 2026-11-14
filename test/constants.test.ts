import { describe, expect, it } from "vitest";

import { getCanonicalURL, getPagePath } from "@/constants";

describe("getPagePath", () => {
	it("drops the .html extension a built page carries", () => {
		expect(getPagePath("/faq.html")).toBe("/faq");
		expect(getPagePath("/games/postbound.html")).toBe("/games/postbound");
	});

	it("maps an index page to its folder", () => {
		expect(getPagePath("/index.html")).toBe("/");
		expect(getPagePath("/blog/index.html")).toBe("/blog");
	});

	it("strips trailing slashes, except from the root", () => {
		expect(getPagePath("/about/")).toBe("/about");
		expect(getPagePath("/")).toBe("/");
	});

	it("leaves an already-clean path alone", () => {
		expect(getPagePath("/blog/some-post")).toBe("/blog/some-post");
	});
});

describe("getCanonicalURL", () => {
	it("resolves the page path against the configured site", () => {
		expect(getCanonicalURL("/faq.html")).toBe("https://adelheid.org/faq");
		expect(getCanonicalURL("/index.html")).toBe("https://adelheid.org/");
	});
});
