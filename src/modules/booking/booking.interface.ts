export type BookingStatus = "confirmed" | "cancelled";

export interface IBooking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ICreateBookingInput {
  event_id: number;
  tickets_booked: number;
}

export interface ICreateBookingDbInput {
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  unit_price: string;
}

export interface IUserBookingEvent {
  id: number;
  title: string;
  date: Date;
  location: string;
}

export interface IUserBookingItem {
  id: number;
  event: IUserBookingEvent;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
}

export interface IUserBookingRow {
  id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
}
