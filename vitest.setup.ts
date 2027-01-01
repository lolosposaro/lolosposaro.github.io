import "@testing-library/jest-dom/vitest";

// jsdom's scrollTo is an unimplemented stub that logs a console warning on
// every call; tests that care about the call still assert on it via a spy.
window.scrollTo = () => {};
