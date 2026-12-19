import axios from "axios";

// The session lives in an httpOnly cookie, so page scripts never see the token.
export const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/users",
  withCredentials: true,
});

/** The message the API sent, or the fallback when there is none. */
export const errorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data?.error ?? fallback;
  }
  return fallback;
};
