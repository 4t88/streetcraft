import { vi } from 'vitest';

export interface FakeMediaQuery {
  readonly matchMedia: (query: string) => MediaQueryList;
  /** Changes the match state and notifies listeners, like an OS setting change. */
  readonly setMatches: (matches: boolean) => void;
  readonly listenerCount: () => number;
}

/** A minimal matchMedia for one media query whose result the test controls. */
export function createFakeMediaQuery(initialMatches: boolean): FakeMediaQuery {
  let matches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const list = {
    get matches() {
      return matches;
    },
    media: '',
    addEventListener: (
      _type: string,
      listener: (event: MediaQueryListEvent) => void,
    ) => {
      listeners.add(listener);
    },
    removeEventListener: (
      _type: string,
      listener: (event: MediaQueryListEvent) => void,
    ) => {
      listeners.delete(listener);
    },
  } as unknown as MediaQueryList;

  return {
    matchMedia: () => list,
    setMatches: (next) => {
      matches = next;
      listeners.forEach((listener) => {
        listener({ matches: next } as MediaQueryListEvent);
      });
    },
    listenerCount: () => listeners.size,
  };
}

/** Replaces window.matchMedia for the current test (restored automatically). */
export function stubWindowMatchMedia(initialMatches: boolean): FakeMediaQuery {
  const fake = createFakeMediaQuery(initialMatches);
  vi.stubGlobal('matchMedia', fake.matchMedia);
  return fake;
}
