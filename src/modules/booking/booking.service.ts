import { AppError } from "../../utils/AppError";
import { withTransaction } from "../../utils/transaction";
import { eventRepository } from "../event/event.repository";
import {
  IBooking,
  ICreateBookingInput,
  IUserBookingItem,
} from "./booking.interface";
import { bookingRepository } from "./booking.repository";

const bookTickets = async (
  userId: number,
  payload: ICreateBookingInput
): Promise<IBooking> => {
  return withTransaction(async (client) => {
    const event = await eventRepository.findEventByIdForUpdate(
      payload.event_id,
      client
    );

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (event.organizer_id === userId) {
      throw new AppError(
        403,
        "Organizers cannot book tickets for their own events"
      );
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot book tickets for an event that has already passed"
      );
    }

    if (event.available_seats < payload.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    await bookingRepository.decrementEventSeats(
      event.id,
      payload.tickets_booked,
      client
    );

    return bookingRepository.createBooking(
      {
        event_id: event.id,
        attendee_id: userId,
        tickets_booked: payload.tickets_booked,
        unit_price: event.price,
      },
      client
    );
  });
};

const getUserBookings = async (
  userId: number
): Promise<IUserBookingItem[]> => {
  const rows = await bookingRepository.findUserBookings(userId);

  return rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBooking = async (
  userId: number,
  bookingId: number
): Promise<IBooking> => {
  return withTransaction(async (client) => {
    const booking = await bookingRepository.findBookingById(bookingId, client);

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== userId) {
      throw new AppError(
        403,
        "Forbidden: this booking belongs to another user"
      );
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    const event = await eventRepository.findEventByIdForUpdate(
      booking.event_id,
      client
    );

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel a booking after the event has started"
      );
    }

    const cancelledBooking = await bookingRepository.cancelBooking(
      bookingId,
      client
    );

    if (!cancelledBooking) {
      throw new AppError(409, "Booking is already cancelled");
    }

    await bookingRepository.incrementEventSeats(
      booking.event_id,
      booking.tickets_booked,
      client
    );

    return cancelledBooking;
  });
};

export const bookingService = {
  bookTickets,
  getUserBookings,
  cancelBooking,
};
