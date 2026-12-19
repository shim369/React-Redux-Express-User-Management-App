export type User = {
  id: number;
  username: string;
  email: string;
  created_at: string;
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
};
