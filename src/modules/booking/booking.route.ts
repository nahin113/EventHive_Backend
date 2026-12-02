import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { USER_ROLE } from "../../types";
import { idParamSchema } from "../../utils/commonSchemas";
import { bookingController } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  validate(createBookingSchema),
  bookingController.bookTickets
);

router.get("/", auth(), bookingController.getUserBookings);

router.patch(
  "/:id/cancel",
  auth(),
  validate(idParamSchema, "params"),
  bookingController.cancelBooking
);

export const bookingRoute = router;
