import { Role, USER_ROLE } from "../../types";
import { AppError } from "../../utils/AppError";
import { withTransaction } from "../../utils/transaction";
import {
  ICreateEventInput,
  IEvent,
  IEventWithOrganizer,
  IUpdateEventDbFields,
  IUpdateEventInput,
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

const updateEvent = async (
  id: number,
  payload: IUpdateEventInput,
  user: { id: number; role: Role }
): Promise<IEvent> => {
  return withTransaction(async (client) => {
    const event = await eventRepository.findEventByIdForUpdate(id, client);

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (user.role !== USER_ROLE.organizer || event.organizer_id !== user.id) {
      throw new AppError(403, "Forbidden: you can only modify your own events");
    }

    const updateFields: IUpdateEventDbFields = { ...payload };

    if (payload.total_seats !== undefined) {
      const sold = await eventRepository.sumConfirmedTickets(id, client);
      const newAvailable = payload.total_seats - sold;

      if (newAvailable < 0) {
        throw new AppError(
          400,
          "total_seats cannot be lower than the number of tickets already sold"
        );
      }

      updateFields.available_seats = newAvailable;
    }

    return eventRepository.updateEvent(id, updateFields, client);
  });
};

const deleteEvent = async (
  id: number,
  user: { id: number; role: Role }
): Promise<null> => {
  return withTransaction(async (client) => {
    const event = await eventRepository.findEventByIdForUpdate(id, client);

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (user.role !== USER_ROLE.organizer || event.organizer_id !== user.id) {
      throw new AppError(403, "Forbidden: you can only modify your own events");
    }

    const confirmedCount = await eventRepository.countConfirmedBookings(
      id,
      client
    );

    if (confirmedCount > 0) {
      throw new AppError(
        400,
        "Cannot delete an event that has confirmed bookings"
      );
    }

    await eventRepository.deleteEvent(id, client);
    return null;
  });
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
