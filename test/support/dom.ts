/**
 * Shared setup for component tests.
 *
 * Import once at the top of any test that renders React, alongside a `@vitest-environment jsdom`
 * docblock. Registered here rather than in `setupFiles` so the node-environment tests never pull in
 * react-dom.
 */

import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Testing Library only auto-cleans when Vitest globals are on, and they are off in this project.
afterEach(cleanup);

// The site persists preferences (the chosen theme) in Web Storage, and the jsdom environment keeps
// one storage for the whole file, so without this a test's choice leaks into the next test's
// initial state. Guarded: an environment without Storage has nothing to clear.
afterEach(() => {
	try {
		localStorage.clear();
		sessionStorage.clear();
	} catch {
		// No Web Storage in this environment
	}
});
