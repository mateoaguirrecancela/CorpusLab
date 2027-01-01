import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FormFieldControl } from '@/components/common/FormFieldControl';

describe('FormFieldControl', () => {
  it('marks the control as invalid and shows the message when there is one', () => {
    render(
      <FormFieldControl
        id="city"
        label="City"
        message="Required field"
        onValueChange={vi.fn()}
        value=""
      />,
    );

    expect(screen.getByLabelText('City')).toBeInvalid();
    expect(screen.getByLabelText('City')).toHaveAccessibleDescription('Required field');
    expect(screen.getByRole('alert')).toHaveTextContent('Required field');
  });

  it('leaves the control valid when there is no message', () => {
    render(<FormFieldControl id="city" label="City" onValueChange={vi.fn()} value="" />);

    expect(screen.getByLabelText('City')).toBeValid();
    expect(screen.getByLabelText('City')).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('passes the invalid state to custom controls', () => {
    render(
      <FormFieldControl
        controlType="custom"
        id="country"
        label="Country"
        message="Required field"
        renderControl={(controlProps) => <input {...controlProps} />}
      />,
    );

    expect(screen.getByLabelText('Country')).toBeInvalid();
    expect(screen.getByLabelText('Country')).toHaveAccessibleDescription('Required field');
  });
});
