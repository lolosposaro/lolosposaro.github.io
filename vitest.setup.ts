import "@testing-library/jest-dom/vitest";

type ObserverCallback = IntersectionObserverCallback;

let lastCallback: ObserverCallback | null = null;

class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin: string = "";
  readonly thresholds: ReadonlyArray<number> = [];

  constructor(callback: ObserverCallback) {
    lastCallback = callback;
  }

  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
  takeRecords = () => [] as IntersectionObserverEntry[];
}

(globalThis as unknown as { IntersectionObserver: typeof IntersectionObserver }).IntersectionObserver =
  MockIntersectionObserver as unknown as typeof IntersectionObserver;

/**
 * Test-only helper: invokes the most recently constructed
 * IntersectionObserver's callback with a single synthetic entry at the
 * given intersectionRatio, so hooks built on IntersectionObserver can be
 * unit-tested without a real layout engine.
 */
export function fireMockIntersection(ratio: number, target: Element = document.body) {
  if (!lastCallback) {
    throw new Error("No IntersectionObserver has been constructed yet");
  }
  const entry = {
    intersectionRatio: ratio,
    isIntersecting: ratio > 0,
    target,
  } as IntersectionObserverEntry;
  lastCallback([entry], new MockIntersectionObserver(() => {}));
}
