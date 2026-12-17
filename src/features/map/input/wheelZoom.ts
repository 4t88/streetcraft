import {
  PINCH_WHEEL_ZOOM_SENSITIVITY_PER_PX,
  WHEEL_LINE_HEIGHT_PX,
  WHEEL_PAGE_HEIGHT_PX,
  WHEEL_ZOOM_SENSITIVITY_PER_PX,
} from '../mapConfig';

export interface WheelInput {
  readonly deltaY: number;
  /** 0 = pixels, 1 = lines, 2 = pages (WheelEvent.deltaMode). */
  readonly deltaMode: number;
  /** Set by browsers for trackpad pinch gestures. */
  readonly ctrlKey: boolean;
}

/** The zoom factor for one wheel event: above 1 zooms in. */
export function wheelZoomFactor(input: WheelInput): number {
  const unit =
    input.deltaMode === 1
      ? WHEEL_LINE_HEIGHT_PX
      : input.deltaMode === 2
        ? WHEEL_PAGE_HEIGHT_PX
        : 1;
  const sensitivity = input.ctrlKey
    ? PINCH_WHEEL_ZOOM_SENSITIVITY_PER_PX
    : WHEEL_ZOOM_SENSITIVITY_PER_PX;
  return Math.exp(-input.deltaY * unit * sensitivity);
}
