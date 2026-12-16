import { fireEvent, render, screen } from '@testing-library/react';
import { Moon, Sun } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { SegmentedControl, type SegmentedOption } from './SegmentedControl';

type Mode = 'day' | 'night' | 'auto';

const options: readonly SegmentedOption<Mode>[] = [
  { value: 'day', label: 'Day', icon: Sun },
  { value: 'night', label: 'Night', icon: Moon },
  { value: 'auto', label: 'Auto' },
];

function renderControl(value: Mode = 'day', onChange = vi.fn()) {
  render(
    <SegmentedControl
      legend="Display mode"
      options={options}
      value={value}
      onChange={onChange}
    />,
  );
  return onChange;
}

describe('SegmentedControl', () => {
  it('is a named group of radios, each found by its label', () => {
    renderControl();

    expect(
      screen.getByRole('group', { name: 'Display mode' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    for (const name of ['Day', 'Night', 'Auto']) {
      expect(screen.getByRole('radio', { name })).toBeInTheDocument();
    }
  });

  it('marks only the selected option as checked', () => {
    renderControl('night');

    expect(screen.getByRole('radio', { name: 'Night' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Day' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Auto' })).not.toBeChecked();
  });

  it('calls onChange with the chosen value', () => {
    const onChange = renderControl('day');

    fireEvent.click(screen.getByRole('radio', { name: 'Auto' }));

    expect(onChange).toHaveBeenCalledWith('auto');
  });

  it('shares one native radio group so arrow keys and Tab behave natively', () => {
    renderControl();

    const names = new Set(
      screen.getAllByRole('radio').map((radio) => radio.getAttribute('name')),
    );
    expect(names.size).toBe(1);
    expect([...names][0]).toBeTruthy();
  });

  it('gives separate controls separate groups', () => {
    render(
      <>
        <SegmentedControl
          legend="First"
          options={options}
          value="day"
          onChange={vi.fn()}
        />
        <SegmentedControl
          legend="Second"
          options={options}
          value="day"
          onChange={vi.fn()}
        />
      </>,
    );

    const first = radioGroupName('First');
    const second = radioGroupName('Second');
    expect(first).not.toBe(second);
  });

  it('hides icons from assistive technology', () => {
    renderControl();

    const icons = document.querySelectorAll('svg');
    expect(icons.length).toBe(2);
    icons.forEach((icon) => {
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('keeps option names accessible when labels are visually collapsed', () => {
    render(
      <SegmentedControl
        legend="Display mode"
        options={options}
        value="day"
        onChange={vi.fn()}
        collapseLabels
      />,
    );

    expect(screen.getByRole('radio', { name: 'Day' })).toBeInTheDocument();
    expect(screen.getByText('Day')).toHaveClass('max-md:sr-only');
  });

  it('requires a legend, so a group cannot be unnamed', () => {
    const unnamed = (
      // @ts-expect-error -- legend is required: a SegmentedControl without one must not compile.
      <SegmentedControl options={options} value="day" onChange={vi.fn()} />
    );
    expect(unnamed).toBeTruthy();
  });
});

function radioGroupName(legend: string): string | null {
  const group = screen.getByRole('group', { name: legend });
  return group.querySelector('input')?.getAttribute('name') ?? null;
}
