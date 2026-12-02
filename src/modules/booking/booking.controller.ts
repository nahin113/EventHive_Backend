import { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { ICreateBookingInput } from "./booking.interface";
import { bookingService } from "./booking.service";

const bookTickets = async (req: Request, res: Response): Promise<void> => {
  const attendeeId = req.user!.id;
  const result = await bookingService.bookTickets(
    attendeeId,
    req.body as ICreateBookingInput
  );

  sendResponse(res, {
    statusCode: 201,
    message: "Tickets booked successfully",
    data: result,
  });
};

const getUserBookings = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const result = await bookingService.getUserBookings(userId);

  sendResponse(res, {
    statusCode: 200,
    message: "Bookings retrieved successfully",
    data: result,
  });
};

const cancelBooking = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const bookingId = Number(req.params.id);
  const result = await bookingService.cancelBooking(userId, bookingId);

  sendResponse(res, {
    statusCode: 200,
    message: "Booking cancelled successfully",
    data: result,
  });
};

export const bookingController = {
  bookTickets,
  getUserBookings,
  cancelBooking,
};
