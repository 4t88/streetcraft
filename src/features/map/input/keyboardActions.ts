import { KEYBOARD_PAN_STEP_PX } from '../mapConfig';

export type KeyboardMapAction =
  /** Moves the map content by a screen distance (drag semantics). */
  | { readonly kind: 'pan'; readonly dx: number; readonly dy: number }
  | { readonly kind: 'zoom'; readonly direction: 1 | -1 };

export interface KeyInput {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
}

/**
 * Zoom keys (D-57). They work wherever focus is, except in text fields and
 * with Ctrl, Cmd, or Alt held, which belong to the browser.
 */
export function zoomKeyAction(input: KeyInput): KeyboardMapAction | null {
  if (input.ctrlKey || input.metaKey || input.altKey) return null;
  switch (input.key) {
    case '+':
    case '=':
      return { kind: 'zoom', direction: 1 };
    case '-':
    case '_':
      return { kind: 'zoom', direction: -1 };
    default:
      return null;
  }
}

/**
 * Arrow keys pan when the map has focus (D-57). Pressing an arrow shows more
 * of the map in that direction, so the content moves the opposite way.
 */
export function arrowKeyAction(input: KeyInput): KeyboardMapAction | null {
  if (input.ctrlKey || input.metaKey || input.altKey) return null;
  const step = KEYBOARD_PAN_STEP_PX;
  switch (input.key) {
    case 'ArrowLeft':
      return { kind: 'pan', dx: step, dy: 0 };
    case 'ArrowRight':
      return { kind: 'pan', dx: -step, dy: 0 };
    case 'ArrowUp':
      return { kind: 'pan', dx: 0, dy: step };
    case 'ArrowDown':
      return { kind: 'pan', dx: 0, dy: -step };
    default:
      return null;
  }
}

const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);

/** Whether typed characters go into this element (so shortcuts must not fire). */
export function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLTextAreaElement) return true;
  if (target instanceof HTMLSelectElement) return true;
  if (target instanceof HTMLInputElement) {
    return !NON_TEXT_INPUT_TYPES.has(target.type);
  }
  return false;
}

/** Whether Space already has a meaning on this element (activating it). */
export function spaceActivates(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    isTextEntryTarget(target) ||
    target instanceof HTMLButtonElement ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLAnchorElement
  );
}
