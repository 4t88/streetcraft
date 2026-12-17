import { describe, expect, it } from 'vitest';
import { KEYBOARD_PAN_STEP_PX } from '../mapConfig';
import {
  arrowKeyAction,
  isTextEntryTarget,
  spaceActivates,
  zoomKeyAction,
} from './keyboardActions';

const plain = { ctrlKey: false, metaKey: false, altKey: false };

describe('zoomKeyAction', () => {
  it('zooms in with + or = and out with - or _', () => {
    for (const key of ['+', '=']) {
      expect(zoomKeyAction({ ...plain, key })).toEqual({
        kind: 'zoom',
        direction: 1,
      });
    }
    for (const key of ['-', '_']) {
      expect(zoomKeyAction({ ...plain, key })).toEqual({
        kind: 'zoom',
        direction: -1,
      });
    }
  });

  it('leaves browser shortcuts alone', () => {
    expect(zoomKeyAction({ ...plain, key: '+', ctrlKey: true })).toBeNull();
    expect(zoomKeyAction({ ...plain, key: '-', metaKey: true })).toBeNull();
    expect(zoomKeyAction({ ...plain, key: '=', altKey: true })).toBeNull();
    expect(zoomKeyAction({ ...plain, key: 'a' })).toBeNull();
  });
});

describe('arrowKeyAction', () => {
  it('shows more of the map in the arrow direction', () => {
    const step = KEYBOARD_PAN_STEP_PX;
    expect(arrowKeyAction({ ...plain, key: 'ArrowRight' })).toEqual({
      kind: 'pan',
      dx: -step,
      dy: 0,
    });
    expect(arrowKeyAction({ ...plain, key: 'ArrowLeft' })).toEqual({
      kind: 'pan',
      dx: step,
      dy: 0,
    });
    expect(arrowKeyAction({ ...plain, key: 'ArrowDown' })).toEqual({
      kind: 'pan',
      dx: 0,
      dy: -step,
    });
    expect(arrowKeyAction({ ...plain, key: 'ArrowUp' })).toEqual({
      kind: 'pan',
      dx: 0,
      dy: step,
    });
  });

  it('ignores arrows with modifiers', () => {
    expect(
      arrowKeyAction({ ...plain, key: 'ArrowUp', altKey: true }),
    ).toBeNull();
  });
});

describe('focus targets', () => {
  function element(html: string): HTMLElement {
    const host = document.createElement('div');
    host.innerHTML = html;
    return host.firstElementChild as HTMLElement;
  }

  it('recognizes text entry fields', () => {
    expect(isTextEntryTarget(element('<input type="text">'))).toBe(true);
    expect(isTextEntryTarget(element('<input type="search">'))).toBe(true);
    expect(isTextEntryTarget(element('<textarea></textarea>'))).toBe(true);
    expect(isTextEntryTarget(element('<select></select>'))).toBe(true);
    expect(isTextEntryTarget(element('<input type="radio">'))).toBe(false);
    expect(isTextEntryTarget(element('<button></button>'))).toBe(false);
    expect(isTextEntryTarget(element('<canvas></canvas>'))).toBe(false);
    expect(isTextEntryTarget(null)).toBe(false);
  });

  it('recognizes elements that Space activates', () => {
    expect(spaceActivates(element('<button></button>'))).toBe(true);
    expect(spaceActivates(element('<input type="radio">'))).toBe(true);
    expect(spaceActivates(element('<a href="#x">x</a>'))).toBe(true);
    expect(spaceActivates(element('<canvas></canvas>'))).toBe(false);
    expect(spaceActivates(document.body)).toBe(false);
  });
});
