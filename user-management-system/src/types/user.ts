export type Role = "user" | "admin";
export type Status = "active" | "suspended";

export type User = {
  id: number;
  username: string;
  email: string;
  /** Null for users from before the date was recorded. */
  created_at: string | null;
  role: Role;
  status: Status;
};

export type Session = {
  user: User;
  /** When the session ends (ISO 8601). */
  expiresAt: string;
};

export type ProfileInput = {
  username: string;
  email: string;
  password?: string;
  role?: Role;
  status?: Status;
};
