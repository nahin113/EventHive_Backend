import { Pool, PoolClient } from "pg";
import { pool } from "../../config/db";
import {
  IBooking,
  ICreateBookingDbInput,
  IUserBookingRow,
} from "./booking.interface";

type QueryExecutor = Pool | PoolClient;

const decrementEventSeats = async (
  eventId: number,
  ticketsBooked: number,
  executor: QueryExecutor = pool
): Promise<void> => {
  await executor.query(
    `UPDATE events
     SET available_seats = available_seats - $2, updated_at = NOW()
     WHERE id = $1`,
    [eventId, ticketsBooked]
  );
};

const incrementEventSeats = async (
  eventId: number,
  ticketsBooked: number,
  executor: QueryExecutor = pool
): Promise<void> => {
  await executor.query(
    `UPDATE events
     SET available_seats = available_seats + $2, updated_at = NOW()
     WHERE id = $1`,
    [eventId, ticketsBooked]
  );
};

const createBooking = async (
  { event_id, attendee_id, tickets_booked, unit_price }: ICreateBookingDbInput,
  executor: QueryExecutor = pool
): Promise<IBooking> => {
  const result = await executor.query<IBooking>(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
     VALUES ($1, $2, $3, ($4::numeric * $3::int))
     RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
    [event_id, attendee_id, tickets_booked, unit_price]
  );

  const booking = result.rows[0];
  if (!booking) {
    throw new Error("Failed to create booking");
  }

  return booking;
};

const findUserBookings = async (
  attendeeId: number,
  executor: QueryExecutor = pool
): Promise<IUserBookingRow[]> => {
  const result = await executor.query<IUserBookingRow>(
    `SELECT
       b.id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       e.id AS event_id,
       e.title AS event_title,
       e.date AS event_date,
       e.location AS event_location
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId]
  );

  return result.rows;
};

const findBookingById = async (
  id: number,
  executor: QueryExecutor = pool
): Promise<IBooking | undefined> => {
  const result = await executor.query<IBooking>(
    `SELECT id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at
     FROM bookings
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};

const cancelBooking = async (
  id: number,
  executor: QueryExecutor = pool
): Promise<IBooking | undefined> => {
  const result = await executor.query<IBooking>(
    `UPDATE bookings
     SET status = 'cancelled', updated_at = NOW()
     WHERE id = $1 AND status = 'confirmed'
     RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
    [id]
  );

  return result.rows[0];
};

export const bookingRepository = {
  decrementEventSeats,
  incrementEventSeats,
  createBooking,
  findUserBookings,
  findBookingById,
  cancelBooking,
};
