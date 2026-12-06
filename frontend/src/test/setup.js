import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Unmount rendered components and reset browser storage between tests
afterEach(() => {
  cleanup();
  sessionStorage.clear();
});
