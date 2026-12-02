import cors from "cors";
import express, { Request, Response } from "express";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

// TODO (later parts): Mount /api/v1 routes here

// TODO (later parts): Mount centralized error-handling middleware here

export default app;
