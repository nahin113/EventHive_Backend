import { Pool, PoolClient } from "pg";
import { pool } from "../../config/db";
import {
  ICreateEventInput,
  IEvent,
  IEventWithOrganizerRow,
  IUpdateEventDbFields,
} from "./event.interface";

type QueryExecutor = Pool | PoolClient;

const UPDATABLE_COLUMNS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
  "available_seats",
] as const;

const createEvent = async (
  data: ICreateEventInput,
  organizerId: number
): Promise<IEvent> => {
  const result = await pool.query<IEvent>(
    `INSERT INTO events (
       title, description, category, date, location,
       total_seats, available_seats, price, organizer_id
     )
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      organizerId,
    ]
  );

  const event = result.rows[0];
  if (!event) {
    throw new Error("Failed to create event");
  }

  return event;
};

const findAllEvents = async (search?: string): Promise<IEvent[]> => {
  const trimmedSearch = search?.trim();

  if (trimmedSearch) {
    const escaped = trimmedSearch.replace(/[\\%_]/g, "\\$&");
    const result = await pool.query<IEvent>(
      `SELECT *
       FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC, id DESC`,
      [`%${escaped}%`]
    );
    return result.rows;
  }

  const result = await pool.query<IEvent>(
    `SELECT *
     FROM events
     ORDER BY created_at DESC, id DESC`
  );
  return result.rows;
};

const findEventWithOrganizer = async (
  id: number
): Promise<IEventWithOrganizerRow | undefined> => {
  const result = await pool.query<IEventWithOrganizerRow>(
    `SELECT
       e.id,
       e.title,
       e.description,
       e.category,
       e.date,
       e.location,
       e.total_seats,
       e.available_seats,
       e.price,
       e.organizer_id,
       e.created_at,
       e.updated_at,
       u.id AS org_id,
       u.name AS org_name,
       u.email AS org_email
     FROM events e
     JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id]
  );

  return result.rows[0];
};

const findEventByIdForUpdate = async (
  id: number,
  executor: QueryExecutor = pool
): Promise<IEvent | undefined> => {
  const result = await executor.query<IEvent>(
    `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
    [id]
  );

  return result.rows[0];
};

const sumConfirmedTickets = async (
  eventId: number,
  executor: QueryExecutor = pool
): Promise<number> => {
  const result = await executor.query<{ total_sold: number }>(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS total_sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );

  return result.rows[0]?.total_sold ?? 0;
};

const countConfirmedBookings = async (
  eventId: number,
  executor: QueryExecutor = pool
): Promise<number> => {
  const result = await executor.query<{ count: number }>(
    `SELECT COUNT(*)::int AS count
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );

  return result.rows[0]?.count ?? 0;
};

const updateEvent = async (
  id: number,
  fields: IUpdateEventDbFields,
  executor: QueryExecutor = pool
): Promise<IEvent> => {
  const setClauses: string[] = [];
  const values: unknown[] = [];

  for (const column of UPDATABLE_COLUMNS) {
    const value = fields[column];
    if (value !== undefined) {
      values.push(value);
      setClauses.push(`${column} = $${values.length}`);
    }
  }

  setClauses.push("updated_at = NOW()");
  values.push(id);

  const result = await executor.query<IEvent>(
    `UPDATE events
     SET ${setClauses.join(", ")}
     WHERE id = $${values.length}
     RETURNING *`,
    values
  );

  const updatedEvent = result.rows[0];
  if (!updatedEvent) {
    throw new Error("Failed to update event");
  }

  return updatedEvent;
};

const deleteEvent = async (
  id: number,
  executor: QueryExecutor = pool
): Promise<void> => {
  await executor.query(`DELETE FROM events WHERE id = $1`, [id]);
};

export const eventRepository = {
  createEvent,
  findAllEvents,
  findEventWithOrganizer,
  findEventByIdForUpdate,
  sumConfirmedTickets,
  countConfirmedBookings,
  updateEvent,
  deleteEvent,
};
