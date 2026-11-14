/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";

/**
 * `getViteConfig` reuses astro.config.mjs, so tests resolve `@/` and `astro:*` virtual modules exactly
 * as the site does. See https://docs.astro.build/en/guides/testing/.
 *
 * Tests mirror `src/` under `test/`, named after the file they cover: `src/constants.ts` is exercised
 * by `test/constants.test.ts`.
 *
 * The default environment is `node`, since most of what is worth testing here is pure logic. A test that
 * renders React opts in with a `@vitest-environment jsdom` docblock and imports `test/support/dom`.
 */
export default getViteConfig({
	test: {
		include: ["test/**/*.test.{ts,tsx}"],
		environment: "node",
		// restoreMocks only covers vi.spyOn; mockReset is what clears call history and implementations on
		// standalone vi.fn() mocks, which module mocks are built from.
		restoreMocks: true,
		mockReset: true,
		unstubEnvs: true,
		unstubGlobals: true
	}
});
