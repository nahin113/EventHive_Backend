import { Role } from "../../types";

export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
}

export type IUserResponse = Omit<IUser, "password">;

export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

export interface ICreateUserInput {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export interface ILoginResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: Role;
  };
}
