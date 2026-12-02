import { AppError } from "../../utils/AppError";
import { withTransaction } from "../../utils/transaction";
import { eventRepository } from "../event/event.repository";
import { IBooking, ICreateBookingInput } from "./booking.interface";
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

export const bookingService = {
  bookTickets,
};
