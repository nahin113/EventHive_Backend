import { Pool, PoolClient } from "pg";
import { pool } from "../../config/db";
import { IBooking, ICreateBookingDbInput } from "./booking.interface";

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

  return result.rows[0];
};

export const bookingRepository = {
  decrementEventSeats,
  createBooking,
};
