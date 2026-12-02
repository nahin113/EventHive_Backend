import cors from "cors";
import express, { Request, Response } from "express";
import { globalErrorHandler, notFound } from "./middleware/error.middleware";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

// TODO (later parts): Mount /api/v1 routers above notFound and globalErrorHandler

app.use(notFound);
app.use(globalErrorHandler);

export default app;
