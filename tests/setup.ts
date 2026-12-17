import "@testing-library/jest-dom";

// Mock IntersectionObserver for Motion animations in jsdom.
// In tests, every observed element is treated as visible.
class MockIntersectionObserver {
  private callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }

  observe(target: Element) {
    const rect = target.getBoundingClientRect();

    const entry = {
      time: Date.now(),
      target,
      rootBounds: null,
      boundingClientRect: rect,
      intersectionRect: rect,
      isIntersecting: true,
      intersectionRatio: 1,
    } as IntersectionObserverEntry;

    this.callback([entry], this as unknown as IntersectionObserver);
  }

  unobserve(_target: Element) {
    // No action needed for this test mock.
  }

  disconnect() {
    // No action needed for this test mock.
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

Object.defineProperty(globalThis, "IntersectionObserver", {
  configurable: true,
  writable: true,
  value: MockIntersectionObserver,
});
