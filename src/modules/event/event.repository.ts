import { pool } from "../../config/db";
import {
  ICreateEventInput,
  IEvent,
  IEventWithOrganizerRow,
} from "./event.interface";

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

  return result.rows[0];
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

export const eventRepository = {
  createEvent,
  findAllEvents,
  findEventWithOrganizer,
};
