import { fetchSession } from "../api/authApi";
import { client } from "../api/client";
import { login, logout } from "./slices/authSlice";
import { AppStore } from "./store";

/** Signs the app out as soon as the API says the session has ended. */
export const watchSession = (store: AppStore) =>
  client.interceptors.response.use(undefined, (error) => {
    if (error?.response?.status === 401 && store.getState().auth.status === "authenticated") {
      store.dispatch(logout());
    }
    return Promise.reject(error);
  });

/** Restores the session from the cookie when the app opens. */
export const restoreSession = async (store: AppStore) => {
  try {
    store.dispatch(login(await fetchSession()));
  } catch {
    store.dispatch(logout());
  }
};
