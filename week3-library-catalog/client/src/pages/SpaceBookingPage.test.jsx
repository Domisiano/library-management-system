import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import SpaceBookingPage from './SpaceBookingPage.jsx';

function fillForm(endTime = '11:00') {
  fireEvent.change(screen.getByLabelText('Study space'), { target: { value: '1' } });
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2099-06-15' } });
  fireEvent.change(screen.getByLabelText('Start time'), { target: { value: '10:00' } });
  fireEvent.change(screen.getByLabelText('End time'), { target: { value: endTime } });
}

describe('SpaceBookingPage', () => {
  it('rejects an end time equal to or earlier than the start time', () => {
    render(<SpaceBookingPage />);
    fillForm('10:00');
    fireEvent.click(screen.getByRole('button', { name: 'Review booking request' }));
    expect(screen.getByRole('alert')).toHaveTextContent('end time must be later');
  });

  it('shows a preview for valid booking details', () => {
    render(<SpaceBookingPage />);
    fillForm('11:00');
    fireEvent.click(screen.getByRole('button', { name: 'Review booking request' }));
const preview = screen.getByRole('status');
expect(within(preview).getByText(/Room A/)).toBeInTheDocument();

  });
});
