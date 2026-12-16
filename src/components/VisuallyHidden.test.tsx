import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VisuallyHidden } from './VisuallyHidden';

describe('VisuallyHidden', () => {
  it('keeps text in the accessibility tree', () => {
    render(
      <button type="button">
        <VisuallyHidden>Close dialog</VisuallyHidden>
      </button>,
    );

    expect(
      screen.getByRole('button', { name: 'Close dialog' }),
    ).toBeInTheDocument();
  });

  it('uses the screen-reader-only style, not display: none', () => {
    render(<VisuallyHidden>Hidden label</VisuallyHidden>);

    expect(screen.getByText('Hidden label')).toHaveClass('sr-only');
  });
});
