export interface EventResource {
  eventID: string;
  title: string;
  location: string;
  date: string;
  seats: number;
  reserved: number;
  seatsLeft: number;
  status: string;
  description?: string;
}

export interface ResourcesResponse {
  data: EventResource[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type ReservationStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface Reservation {
  reservationID: string;
  eventID: string;
  eventTitle: string;
  studentID: string;
  studentUsername: string;
  seatsRequested: number;
  status: ReservationStatus;
  lastUpdate: string;
}
