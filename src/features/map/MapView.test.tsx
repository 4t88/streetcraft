import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import en from '../../i18n/locales/en/common.json';
import { canvasSupport, fakeContextOf } from '../../test/fakeCanvasContext';
import { renderWithProviders } from '../../test/renderWithProviders';
import { MapView } from './MapView';

function mapSurface(): HTMLCanvasElement {
  return screen.getByRole<HTMLCanvasElement>('application', {
    name: en.map.surfaceLabel,
  });
}

describe('MapView', () => {
  it('is a labeled map region with a described, focusable surface', () => {
    renderWithProviders(<MapView />);
    expect(
      screen.getByRole('region', { name: en.map.title }),
    ).toBeInTheDocument();
    const surface = mapSurface();
    expect(surface.tagName).toBe('CANVAS');
    expect(surface).toHaveAttribute('tabindex', '0');
    expect(surface).toHaveAccessibleDescription(en.map.instructions);
    expect(
      screen.getByRole('group', { name: en.map.controlsLabel }),
    ).toBeInTheDocument();
  });

  it('shows a restoring notice while the drawing context is lost', () => {
    renderWithProviders(<MapView />);
    act(() => {
      mapSurface().dispatchEvent(new Event('contextlost'));
    });
    expect(
      screen
        .getAllByRole('status')
        .some((el) => el.textContent === en.map.restoring),
    ).toBe(true);
    act(() => {
      mapSurface().dispatchEvent(new Event('contextrestored'));
    });
    expect(screen.queryByText(en.map.restoring)).not.toBeInTheDocument();
  });

  it('shows a translated error with a working retry when no context is available', () => {
    canvasSupport.available = false;
    renderWithProviders(<MapView />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(en.map.failedTitle);
    expect(alert).toHaveTextContent(en.map.failedBody);
    for (const name of [en.map.zoomIn, en.map.zoomOut, en.map.resetView]) {
      expect(screen.getByRole('button', { name })).toBeDisabled();
    }
    expect(screen.queryByRole('application')).not.toBeInTheDocument();

    canvasSupport.available = true;
    fireEvent.click(screen.getByRole('button', { name: en.map.retry }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(fakeContextOf(mapSurface())).toBeDefined();
    expect(screen.getByRole('button', { name: en.map.zoomIn })).toBeEnabled();
  });
});
