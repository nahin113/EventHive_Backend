import { z } from "zod";

const eventBaseFields = {
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(255, "Title must be at most 255 characters"),
  description: z.string().trim().min(1, "Description is required"),
  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .max(255, "Category must be at most 255 characters"),
  date: z
    .string()
    .trim()
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Invalid date format",
    }),
  location: z
    .string()
    .trim()
    .min(1, "Location is required")
    .max(255, "Location must be at most 255 characters"),
  total_seats: z
    .number()
    .int("Must be an integer")
    .min(1, "Must be at least 1"),
  price: z
    .number()
    .min(0, "Price must be 0 or greater")
    .refine(
      (val) =>
        Number.isFinite(val) &&
        Math.abs(val * 100 - Math.round(val * 100)) < 1e-6,
      {
        message: "Price can have at most 2 decimal places",
      }
    ),
};

export const createEventSchema = z.object(eventBaseFields);

export const updateEventSchema = z
  .object({
    title: eventBaseFields.title.optional(),
    description: eventBaseFields.description.optional(),
    category: eventBaseFields.category.optional(),
    date: eventBaseFields.date.optional(),
    location: eventBaseFields.location.optional(),
    total_seats: eventBaseFields.total_seats.optional(),
    price: eventBaseFields.price.optional(),
  })
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
      message: "At least one field is required",
    }
  );

export const searchQuerySchema = z.object({
  search: z.string().trim().optional(),
});
