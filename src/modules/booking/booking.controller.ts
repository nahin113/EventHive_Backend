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

export const bookingController = {
  bookTickets,
};
