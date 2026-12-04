export interface IUser {
  id: string;
  name: string;
  email: string | null;
  username: string | null;
  role: string;
  isActive: boolean;
  lastLoginAt: string;
  createdAt: string;
  updatedAt: string;
}

export const USER_ROLE_OPTIONS = [
  { label: "User", value: "user" },
  { label: "Admin", value: "admin" },
  { label: "Super Admin", value: "super_admin" },
  { label: "Kasir (POS only)", value: "kasir" },
];

export const USERS_RESOURCE = "users";

/** Roles that may manage accounts (the API answers 403 for the others). */
export const USER_ADMIN_ROLES = ["admin", "super_admin"];

export const canManageUsers = (role?: string | null) =>
  USER_ADMIN_ROLES.includes(role ?? "");

/** Only a super admin may give the super admin role (the API enforces it). */
export const roleOptionsFor = (actorRole?: string | null) =>
  actorRole === "super_admin"
    ? USER_ROLE_OPTIONS
    : USER_ROLE_OPTIONS.filter((r) => r.value !== "super_admin");

export const userRoleLabel = (role: string) =>
  USER_ROLE_OPTIONS.find((r) => r.value === role)?.label ?? role;
