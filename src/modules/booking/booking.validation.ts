import { z } from "zod";

export const createBookingSchema = z.object({
  event_id: z
    .number()
    .int("Must be an integer")
    .positive("Must be a positive integer"),
  tickets_booked: z
    .number()
    .int("Must be an integer")
    .min(1, "Must be at least 1"),
});
