/** One recorded call on a fake 2D context: method name and arguments. */
export type CanvasCall = readonly [method: string, ...args: unknown[]];

export interface FakeCanvasContext {
  readonly calls: CanvasCall[];
  fillStyle: string;
  strokeStyle: string;
  lineWidth: number;
  /** Simulates a lost context for isContextLost(). */
  lost: boolean;
}

const RECORDED_METHODS = [
  'setTransform',
  'fillRect',
  'beginPath',
  'moveTo',
  'lineTo',
  'stroke',
] as const;

/**
 * A minimal CanvasRenderingContext2D stand-in that records drawing calls, for
 * jsdom, which has no canvas implementation. Style assignments are recorded
 * as "set:<property>" calls.
 */
export function createFakeCanvasContext(): FakeCanvasContext &
  CanvasRenderingContext2D {
  const calls: CanvasCall[] = [];
  const styles: Record<string, unknown> = {
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
  };
  const fake: Record<string | symbol, unknown> = {
    calls,
    lost: false,
    isContextLost() {
      return fake.lost === true;
    },
  };
  for (const method of RECORDED_METHODS) {
    fake[method] = (...args: unknown[]) => {
      calls.push([method, ...args]);
    };
  }
  for (const property of Object.keys(styles)) {
    Object.defineProperty(fake, property, {
      get: () => styles[property],
      set: (value: unknown) => {
        styles[property] = value;
        calls.push([`set:${property}`, value]);
      },
    });
  }
  return fake as unknown as FakeCanvasContext & CanvasRenderingContext2D;
}

const contexts = new WeakMap<HTMLCanvasElement, FakeCanvasContext>();

/** The fake context of a canvas, as returned by getContext('2d'). */
export function fakeContextOf(canvas: HTMLCanvasElement): FakeCanvasContext {
  const context = contexts.get(canvas);
  if (!context) throw new Error('This canvas has no 2D context yet.');
  return context;
}

/** When true, getContext('2d') returns null, like a browser that cannot draw. */
export const canvasSupport = { available: true };

/** Installs the fake as the 2D context of every jsdom canvas. */
export function installFakeCanvas(): void {
  HTMLCanvasElement.prototype.getContext = function getContext(
    this: HTMLCanvasElement,
    contextId: string,
  ) {
    if (contextId !== '2d' || !canvasSupport.available) return null;
    let context = contexts.get(this);
    if (!context) {
      context = createFakeCanvasContext();
      contexts.set(this, context);
    }
    return context;
  } as typeof HTMLCanvasElement.prototype.getContext;
}
