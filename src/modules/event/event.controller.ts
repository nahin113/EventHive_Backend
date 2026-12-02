import { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { ICreateEventInput, IUpdateEventInput } from "./event.interface";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response): Promise<void> => {
  const organizerId = req.user!.id;
  const result = await eventService.createEvent(
    req.body as ICreateEventInput,
    organizerId
  );

  sendResponse(res, {
    statusCode: 201,
    message: "Event created successfully",
    data: result,
  });
};

const getAllEvents = async (req: Request, res: Response): Promise<void> => {
  const search =
    typeof req.query.search === "string" ? req.query.search : undefined;
  const result = await eventService.getAllEvents(search);

  sendResponse(res, {
    statusCode: 200,
    message: "Events retrieved successfully",
    data: result,
  });
};

const getSingleEvent = async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id);
  const result = await eventService.getSingleEvent(id);

  sendResponse(res, {
    statusCode: 200,
    message: "Event retrieved successfully",
    data: result,
  });
};

const updateEvent = async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id);
  const result = await eventService.updateEvent(
    id,
    req.body as IUpdateEventInput,
    req.user!
  );

  sendResponse(res, {
    statusCode: 200,
    message: "Event updated successfully",
    data: result,
  });
};

const deleteEvent = async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id);
  await eventService.deleteEvent(id, req.user!);

  sendResponse(res, {
    statusCode: 200,
    message: "Event deleted successfully",
    data: null,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
