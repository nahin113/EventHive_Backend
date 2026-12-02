import { AppError } from "../../utils/AppError";
import {
  ICreateEventInput,
  IEvent,
  IEventWithOrganizer,
} from "./event.interface";
import { eventRepository } from "./event.repository";

const createEvent = async (
  data: ICreateEventInput,
  organizerId: number
): Promise<IEvent> => {
  return eventRepository.createEvent(data, organizerId);
};

const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  return eventRepository.findAllEvents(search);
};

const getSingleEvent = async (id: number): Promise<IEventWithOrganizer> => {
  const row = await eventRepository.findEventWithOrganizer(id);

  if (!row) {
    throw new AppError(404, "Event not found");
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.org_id,
      name: row.org_name,
      email: row.org_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
};
