import type { AuthProvider } from "@refinedev/core";
import { axiosInstance } from "@providers/axios";
import { authStorage, type AuthUser } from "@lib/authStorage";

/**
 * Token-based auth against the separate Dolphin API.
 *
 * API contract:
 *   POST /auth/login  { login, password } → { token: string, user: AuthUser }
 *                     (login = username or email)
 *   GET  /auth/me                          → { data: AuthUser }   (Bearer token)
 * A 401 for the token currently in use logs the user out.
 *
 * Accounts are shared with the POS app. Role "kasir" (cashier) may only use
 * the POS, so it is refused here (the API also answers 403 for it).
 */
interface LoginResponse {
  token: string;
  user: AuthUser;
}

const POS_ONLY_ROLES = ["kasir"];

export const authProvider: AuthProvider = {
  login: async ({ login, password }) => {
    let data: LoginResponse;
    try {
      ({ data } = await axiosInstance.post<LoginResponse>("/auth/login", {
        login,
        password,
      }));
    } catch (error) {
      // 429 = too many failed attempts; the API says how long to wait.
      const err = error as { statusCode?: number; message?: string };
      return {
        success: false,
        error: {
          name: "Login Failed",
          message:
            err?.statusCode === 429
              ? (err.message ?? "Too many failed attempts. Try again later.")
              : "Invalid username/email or password. Please try again.",
        },
      };
    }

    if (POS_ONLY_ROLES.includes(data.user.role)) {
      return {
        success: false,
        error: {
          name: "Login Failed",
          message: "Cashier accounts can only sign in to the POS app.",
        },
      };
    }

    authStorage.set(data.token, data.user);
    return {
      success: true,
      redirectTo: "/dashboard",
      successNotification: {
        message: "Welcome back to Dolphin Portal!",
        description: "You have successfully logged in.",
      },
    };
  },

  logout: async () => {
    // onError already dropped the token: the session expired. No redirectTo, so
    // the route guard redirects and keeps the page in `/login?to=...`.
    if (!authStorage.getToken()) {
      return {
        success: true,
        successNotification: {
          message: "Session Expired",
          description: "Please sign in again to continue.",
        },
      };
    }

    authStorage.clear();
    return {
      success: true,
      redirectTo: "/login",
      successNotification: {
        message: "Logout Successful",
        description: "You have been logged out of your account.",
      },
    };
  },

  onError: async (error) => {
    if (error?.statusCode !== 401) return { error };

    // Refine keeps failed queries in its cache and reports them again when the
    // page remounts after signing in (`/login?to=...`). Those 401s belong to the
    // old token and must not log the new session out.
    const token = authStorage.getToken();
    if (!token || error.authorization !== `Bearer ${token}`) return {};

    authStorage.clear();
    return { logout: true };
  },

  check: async () => {
    if (authStorage.getToken()) {
      return { authenticated: true };
    }
    return {
      authenticated: false,
      logout: true,
      redirectTo: "/login",
    };
  },

  getPermissions: async () => authStorage.getUser()?.role ?? null,

  getIdentity: async () => authStorage.getUser(),
};
