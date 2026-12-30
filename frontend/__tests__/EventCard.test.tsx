import { render, screen } from '@testing-library/react';
import { EventCard } from '@/components/EventCard';
import { EventResource } from '@/lib/types';

describe('EventCard', () => {
  const baseEvent: EventResource = {
    eventID: 'EVT-101',
    title: 'Intro to AI Workshop',
    location: 'Auditorium A',
    date: '2026-05-15T10:00:00Z',
    seats: 100,
    reserved: 10,
    seatsLeft: 90,
    status: 'Published',
  };

  it('displays remaining seats when seats are available', () => {
    render(<EventCard event={baseEvent} />);
    expect(screen.getByText('Intro to AI Workshop')).toBeInTheDocument();
    expect(screen.getByText('90 / 100 seats left')).toBeInTheDocument();
  });

  it('displays "No seats left" when seatsLeft is 0', () => {
    render(<EventCard event={{ ...baseEvent, reserved: 100, seatsLeft: 0 }} />);
    expect(screen.getByText('No seats left')).toBeInTheDocument();
  });
});
