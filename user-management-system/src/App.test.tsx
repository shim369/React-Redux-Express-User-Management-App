import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as authApi from "./api/authApi";
import * as userApi from "./api/userApi";
import App from "./App";
import { login, logout } from "./redux/slices/authSlice";
import { User } from "./types/user";
import { createStore } from "./redux/store";

vi.mock("./api/authApi");
vi.mock("./api/userApi");

const aiko = { id: 1, username: "Aiko Tanaka", email: "aiko@example.com", created_at: "2026-12-02T03:00:00Z", role: "user", status: "active" } as const;
const ken = { id: 2, username: "Ken Sato", email: "ken@example.com", created_at: null, role: "user", status: "active" } as const;
const session = { user: aiko, expiresAt: new Date(Date.now() + 3600_000).toISOString() };

const open = (path: string, signedIn = true, user: User = aiko) => {
  const store = createStore();
  store.dispatch(signedIn ? login({ ...session, user }) : logout());
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>
  );
  return { store, user: userEvent.setup() };
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(userApi.fetchUsers).mockResolvedValue([aiko, ken]);
  vi.mocked(userApi.fetchUserById).mockImplementation(async (id) => (String(id) === "1" ? aiko : ken));
});

describe("login", () => {
  it("sends guests to the login page, then back to where they were going", async () => {
    vi.mocked(authApi.loginUser).mockResolvedValue(session);
    const { user } = open("/settings", false);
    expect(screen.getByRole("heading", { name: "Welcome back" })).toBeInTheDocument();

    await user.type(screen.getByLabelText("Email"), aiko.email);
    await user.type(screen.getByLabelText("Password"), "correct-horse");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("heading", { name: "Settings" })).toBeInTheDocument();
  });

  it("keeps the session when an existing user adds another", async () => {
    vi.mocked(authApi.registerUser).mockResolvedValue(ken);
    const { user, store } = open("/register");
    await user.type(screen.getByLabelText("Name"), ken.username);
    await user.type(screen.getByLabelText("Email"), ken.email);
    await user.type(screen.getByLabelText("Password"), "battery-staple");
    await user.click(screen.getByRole("button", { name: "Add user" }));

    expect(await screen.findByRole("heading", { name: "Users" })).toBeInTheDocument();
    expect(authApi.loginUser).not.toHaveBeenCalled();
    expect(store.getState().auth.user).toEqual(aiko);
  });
});

describe("users", () => {
  it("filters by name or email", async () => {
    const { user } = open("/");
    expect(await screen.findByRole("link", { name: "View Ken Sato" })).toBeInTheDocument();
    await user.type(screen.getByRole("searchbox"), "AIKO@");
    expect(screen.queryByRole("link", { name: "View Ken Sato" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View Aiko Tanaka" })).toBeInTheDocument();
  });
});

describe("profile", () => {
  it("shows another user without edit or delete", async () => {
    open("/profile/2");
    expect(await screen.findByRole("heading", { name: "Ken Sato" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete user…" })).not.toBeInTheDocument();
  });

  it("leaves the password out when it is blank", async () => {
    vi.mocked(userApi.updateUserProfile).mockResolvedValue({ ...aiko, username: "Aiko T" });
    const { user, store } = open("/profile");
    const name = await screen.findByLabelText("Name");
    await user.clear(name);
    await user.type(name, "Aiko T");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Changes saved.")).toBeInTheDocument();
    expect(userApi.updateUserProfile).toHaveBeenCalledWith(1, { username: "Aiko T", email: aiko.email });
    expect(store.getState().auth.user?.username).toBe("Aiko T");
  });

  it("asks before deleting, then signs out", async () => {
    const { user } = open("/profile");
    await user.click(await screen.findByRole("button", { name: "Delete user…" }));
    expect(userApi.deleteUserById).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Yes, delete Aiko" }));
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  });
});

describe("admin", () => {
  const admin: User = { ...aiko, role: "admin" };

  it("suspends another user and stays signed in as itself", async () => {
    vi.mocked(userApi.updateUserProfile).mockResolvedValue({ ...ken, status: "suspended" });
    const { user, store } = open("/profile/2", true, admin);
    await user.selectOptions(await screen.findByLabelText("Status"), "suspended");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("Changes saved.")).toBeInTheDocument();
    expect(userApi.updateUserProfile).toHaveBeenCalledWith(2, {
      username: ken.username,
      email: ken.email,
      role: "user",
      status: "suspended",
    });
    expect(store.getState().auth.user).toEqual(admin);
  });

  it("returns to the list after deleting another user", async () => {
    const { user } = open("/profile/2", true, admin);
    await user.click(await screen.findByRole("button", { name: "Delete user…" }));
    await user.click(screen.getByRole("button", { name: "Yes, delete Ken" }));
    expect(await screen.findByRole("heading", { name: "Users" })).toBeInTheDocument();
  });

  it("does not offer its own role or status", async () => {
    vi.mocked(userApi.fetchUserById).mockResolvedValue(admin);
    open("/profile", true, admin);
    expect(await screen.findByLabelText("Name")).toBeInTheDocument();
    expect(screen.queryByLabelText("Role")).not.toBeInTheDocument();
  });
});

describe("settings", () => {
  it("applies and stores the text size only on save", async () => {
    const { user } = open("/settings");
    await user.click(screen.getByRole("radio", { name: "Large" }));
    expect(document.documentElement.style.fontSize).toBe("");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(document.documentElement.style.fontSize).toBe("20px");
    expect(localStorage.getItem("textSize")).toBe("large");
  });
});
