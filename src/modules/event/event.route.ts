import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { USER_ROLE } from "../../types";
import { idParamSchema } from "../../utils/commonSchemas";
import { eventController } from "./event.controller";
import {
  createEventSchema,
  searchQuerySchema,
  updateEventSchema,
} from "./event.validation";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.organizer),
  validate(createEventSchema),
  eventController.createEvent
);

router.get(
  "/",
  validate(searchQuerySchema, "query"),
  eventController.getAllEvents
);

router.get(
  "/:id",
  validate(idParamSchema, "params"),
  eventController.getSingleEvent
);

router.patch(
  "/:id",
  auth(),
  validate(idParamSchema, "params"),
  validate(updateEventSchema),
  eventController.updateEvent
);

router.delete(
  "/:id",
  auth(),
  validate(idParamSchema, "params"),
  eventController.deleteEvent
);

export const eventRoute = router;
