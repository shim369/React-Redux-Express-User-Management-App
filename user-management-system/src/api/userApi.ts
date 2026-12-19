import { ProfileInput, User } from "../types/user";
import { client } from "./client";

export const fetchUsers = async (): Promise<User[]> => {
  const response = await client.get<User[]>("");
  return response.data;
};

export const fetchUserById = async (id: number | string): Promise<User> => {
  const response = await client.get<User>(`/${id}`);
  return response.data;
};

export const updateUserProfile = async (
  id: number | string,
  data: ProfileInput
): Promise<User> => {
  const response = await client.put<User>(`/${id}`, data);
  return response.data;
};

export const deleteUserById = async (id: number): Promise<void> => {
  await client.delete(`/${id}`);
};
