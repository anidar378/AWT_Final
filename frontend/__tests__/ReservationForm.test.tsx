import { render, screen, fireEvent } from '@testing-library/react';
import { ReservationForm } from '@/components/ReservationForm';
import { EventResource } from '@/lib/types';

const sampleEvents: EventResource[] = [
  {
    eventID: 'EVT-103',
    title: 'Hackathon Kickoff',
    location: 'CS Lab 3',
    date: '2026-05-25T14:00:00Z',
    seats: 5,
    reserved: 0,
    seatsLeft: 5,
    status: 'Published',
  },
];

describe('ReservationForm', () => {
  it('shows validation error when submitted with empty event selection', () => {
    const onReserve = jest.fn();
    render(<ReservationForm events={sampleEvents} onReserve={onReserve} />);

    fireEvent.change(screen.getByLabelText(/event/i), { target: { value: '' } });
    fireEvent.submit(screen.getByRole('button', { name: /reserve seat/i }).closest('form')!);

    expect(screen.getByText('Please select an event.')).toBeInTheDocument();
    expect(onReserve).not.toHaveBeenCalled();
  });

  it('displays API 409 error message next to the form', () => {
    render(
      <ReservationForm
        events={sampleEvents}
        onReserve={jest.fn()}
        apiError="No seats left"
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent('No seats left');
  });
});
