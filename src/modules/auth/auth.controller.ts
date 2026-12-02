import { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { ILoginPayload, ISignupPayload } from "./auth.interface";
import { authService } from "./auth.service";

const signup = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.signupUser(req.body as ISignupPayload);

  sendResponse(res, {
    statusCode: 201,
    message: "User registered successfully",
    data: result,
  });
};

const login = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.loginUser(req.body as ILoginPayload);

  sendResponse(res, {
    statusCode: 200,
    message: "Login successful",
    data: result,
  });
};

export const authController = {
  signup,
  login,
};
