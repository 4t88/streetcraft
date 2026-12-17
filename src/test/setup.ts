import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { canvasSupport, installFakeCanvas } from './fakeCanvasContext';

// jsdom has no canvas: give every canvas a recording 2D context.
installFakeCanvas();

afterEach(() => {
  cleanup();
  canvasSupport.available = true;
});
