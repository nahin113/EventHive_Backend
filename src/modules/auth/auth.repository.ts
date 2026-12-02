import { pool } from "../../config/db";
import { ICreateUserInput, IUser, IUserResponse } from "./auth.interface";

const findUserByEmail = async (email: string): Promise<IUser | undefined> => {
  const result = await pool.query<IUser>(
    `SELECT id, name, email, password, role, created_at, updated_at
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0];
};

const createUser = async ({
  name,
  email,
  password,
  role,
}: ICreateUserInput): Promise<IUserResponse> => {
  const result = await pool.query<IUserResponse>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, password, role]
  );

  return result.rows[0];
};

export const authRepository = {
  findUserByEmail,
  createUser,
};
