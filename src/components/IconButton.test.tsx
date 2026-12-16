import { fireEvent, render, screen } from '@testing-library/react';
import { Settings } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('is found by its label as its accessible name', () => {
    render(<IconButton label="Open settings" icon={Settings} />);

    expect(
      screen.getByRole('button', { name: 'Open settings' }),
    ).toBeInTheDocument();
  });

  it('hides the icon from assistive technology', () => {
    render(<IconButton label="Open settings" icon={Settings} />);

    const button = screen.getByRole('button', { name: 'Open settings' });
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(button).toHaveTextContent('');
  });

  it('calls onClick when clicked and not when disabled', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <IconButton label="Go" icon={Settings} onClick={onClick} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <IconButton label="Go" icon={Settings} onClick={onClick} disabled />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('exposes toggle state only when pressed is provided', () => {
    const { rerender } = render(<IconButton label="Grid" icon={Settings} />);
    expect(screen.getByRole('button', { name: 'Grid' })).not.toHaveAttribute(
      'aria-pressed',
    );

    rerender(<IconButton label="Grid" icon={Settings} pressed={false} />);
    expect(
      screen.getByRole('button', { name: 'Grid', pressed: false }),
    ).toBeInTheDocument();

    rerender(<IconButton label="Grid" icon={Settings} pressed />);
    expect(
      screen.getByRole('button', { name: 'Grid', pressed: true }),
    ).toBeInTheDocument();
  });

  it('requires a label, so an icon-only button cannot be unnamed', () => {
    // @ts-expect-error -- label is required: an IconButton without a label must not compile.
    const unnamed = <IconButton icon={Settings} />;
    expect(unnamed).toBeTruthy();
  });
});
