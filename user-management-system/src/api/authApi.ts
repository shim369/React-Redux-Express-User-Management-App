import { Session, User } from "../types/user";
import { client } from "./client";

export const loginUser = async (email: string, password: string): Promise<Session> => {
  const response = await client.post<Session>("/login", { email, password });
  return response.data;
};

export const registerUser = async (
  username: string,
  email: string,
  password: string
): Promise<User> => {
  const response = await client.post<User>("/register", { username, email, password });
  return response.data;
};

export const logoutUser = async (): Promise<void> => {
  await client.post("/logout");
};

export const fetchSession = async (): Promise<Session> => {
  const response = await client.get<Session>("/me");
  return response.data;
};
