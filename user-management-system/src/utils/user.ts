import { User } from "../types/user";

export const initials = (name: string): string => {
  const words = name.trim().split(/\s+/);
  const first = [...(words[0] ?? "")][0] ?? "";
  const last = words.length > 1 ? ([...(words.at(-1) ?? "")][0] ?? "") : "";
  return (first + last).toUpperCase();
};

/** YYYY-MM-DD in the viewer's time zone, or "Unknown". */
export const joinedDate = (user: User): string =>
  user.created_at ? new Date(user.created_at).toLocaleDateString("sv-SE") : "Unknown";

export const matchesSearch = (user: User, search: string): boolean => {
  const text = search.trim().toLowerCase();
  return user.username.toLowerCase().includes(text) || user.email.toLowerCase().includes(text);
};

export const timeLeft = (expiresAt: string, now = Date.now()): string => {
  const minutes = Math.max(0, Math.round((new Date(expiresAt).getTime() - now) / 60000));
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h` : `${minutes} min`;
};
