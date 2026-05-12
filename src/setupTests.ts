import "@testing-library/jest-dom/vitest";
import { server } from "./tests/mocks/server";
import { beforeAll, afterAll, afterEach, vi } from "vitest";

// Node 22+ introduced a native localStorage global that lacks standard methods.
// Polyfill with a proper in-memory implementation so tests behave like a browser.
const localStoragePolyfill = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = String(value); },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
    get length() { return Object.keys(store).length; },
    key: (index: number) => Object.keys(store)[index] ?? null,
  };
})();

vi.stubGlobal("localStorage", localStoragePolyfill);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
