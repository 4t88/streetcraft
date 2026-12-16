import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Panel } from './Panel';

describe('Panel', () => {
  it('is a region named by its visible heading', () => {
    render(<Panel title="Inspector">Details</Panel>);

    const region = screen.getByRole('region', { name: 'Inspector' });
    expect(region).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Inspector' }),
    ).toBeInTheDocument();
    expect(region).toHaveTextContent('Details');
  });

  it('gives each panel its own name', () => {
    render(
      <>
        <Panel title="First" />
        <Panel title="Second" />
      </>,
    );

    expect(screen.getByRole('region', { name: 'First' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Second' })).toBeInTheDocument();
  });

  it('uses the surface background by default and the map background on request', () => {
    render(
      <>
        <Panel title="Plain" />
        <Panel title="Map" tone="map" />
      </>,
    );

    const plain = screen.getByRole('region', { name: 'Plain' });
    const map = screen.getByRole('region', { name: 'Map' });
    expect(plain).toHaveClass('bg-surface');
    expect(plain).not.toHaveClass('bg-map-bg');
    expect(map).toHaveClass('bg-map-bg');
    expect(map).not.toHaveClass('bg-surface');
    expect(plain).toHaveClass('border-line');
    expect(map).toHaveClass('border-dashed', 'border-line-strong');
    expect(map).not.toHaveClass('border-line');
  });

  it('requires a title, so a panel cannot be unnamed', () => {
    // @ts-expect-error -- title is required: a Panel without a title must not compile.
    const unnamed = <Panel />;
    expect(unnamed).toBeTruthy();
  });
});
