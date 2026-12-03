import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import config from "../../config/env";
import { Role } from "../../types";
import { AppError } from "../../utils/AppError";
import {
  ILoginPayload,
  ILoginResponse,
  ISignupPayload,
  IUserResponse,
} from "./auth.interface";
import { authRepository } from "./auth.repository";

const SALT_ROUNDS = 10;

const signupUser = async (payload: ISignupPayload): Promise<IUserResponse> => {
  const existingUser = await authRepository.findUserByEmail(payload.email);

  if (existingUser) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);
  const role: Role = payload.role ?? "attendee";

  return authRepository.createUser({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role,
  });
};

const loginUser = async (payload: ILoginPayload): Promise<ILoginResponse> => {
  const user = await authRepository.findUserByEmail(payload.email);

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password);

  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const expiresIn = config.jwt_expires_in as Exclude<
    SignOptions["expiresIn"],
    undefined
  >;

  const token = jwt.sign(
    { id: user.id, role: user.role },
    config.jwt_secret,
    { expiresIn }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signupUser,
  loginUser,
};
