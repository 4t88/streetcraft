import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import en from '../../i18n/locales/en/common.json';
import { renderWithProviders } from '../../test/renderWithProviders';
import { MapControls } from './MapControls';
import { createMapViewStore } from './mapViewStore';

function setup(disabled = false) {
  const store = createMapViewStore({ width: 800, height: 600 });
  renderWithProviders(<MapControls store={store} disabled={disabled} />);
  return { store };
}

describe('MapControls', () => {
  it('is a labeled group with zoom out, the zoom level, zoom in, and reset', () => {
    setup();
    expect(
      screen.getByRole('group', { name: en.map.controlsLabel }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: en.map.zoomOut })).toBeEnabled();
    expect(screen.getByRole('button', { name: en.map.zoomIn })).toBeEnabled();
    expect(
      screen.getByRole('status', { name: en.map.zoomLevel }),
    ).toHaveTextContent('100%');
    // Nothing to reset in the initial view.
    expect(
      screen.getByRole('button', { name: en.map.resetView }),
    ).toBeDisabled();
  });

  it('changes the zoom and updates the readout', () => {
    const { store } = setup();
    fireEvent.click(screen.getByRole('button', { name: en.map.zoomIn }));
    expect(store.getState().camera.zoom).toBe(3);
    expect(
      screen.getByRole('status', { name: en.map.zoomLevel }),
    ).toHaveTextContent('150%');
    fireEvent.click(screen.getByRole('button', { name: en.map.zoomOut }));
    fireEvent.click(screen.getByRole('button', { name: en.map.zoomOut }));
    expect(
      screen.getByRole('status', { name: en.map.zoomLevel }),
    ).toHaveTextContent('75%');
  });

  it('disables zoom buttons at the zoom limits', () => {
    setup();
    const zoomIn = screen.getByRole('button', { name: en.map.zoomIn });
    for (let i = 0; i < 10 && !zoomIn.hasAttribute('disabled'); i += 1)
      fireEvent.click(zoomIn);
    expect(zoomIn).toBeDisabled();
    expect(
      screen.getByRole('status', { name: en.map.zoomLevel }),
    ).toHaveTextContent('400%');
  });

  it('resets the view', () => {
    const { store } = setup();
    act(() => {
      store.panByScreen(100, 50);
    });
    const reset = screen.getByRole('button', { name: en.map.resetView });
    expect(reset).toBeEnabled();
    fireEvent.click(reset);
    expect(store.getState().camera).toEqual({
      centerX: 0,
      centerY: 0,
      zoom: 2,
    });
  });

  it('shows keyboard shortcuts in tooltips', () => {
    setup();
    expect(screen.getByRole('button', { name: en.map.zoomIn })).toHaveAttribute(
      'title',
      en.map.zoomInHint,
    );
    expect(screen.getByRole('button', { name: en.map.zoomIn })).toHaveAttribute(
      'aria-keyshortcuts',
      '+',
    );
  });

  it('disables every button when the map cannot be drawn', () => {
    setup(true);
    for (const button of screen.getAllByRole('button'))
      expect(button).toBeDisabled();
  });
});
