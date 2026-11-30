/**
 * Role resolution and verification utilities for Workspace App.
 */

export type UserRole = "admin" | "instructor" | "student" | "client" | "member";

/**
 * Checks whether the given user object or roles array includes admin permissions.
 */
export function isUserAdmin(userOrRoles: any): boolean {
  if (!userOrRoles) return false;
  const roles = Array.isArray(userOrRoles)
    ? userOrRoles
    : Array.isArray(userOrRoles.roles)
    ? userOrRoles.roles
    : [];

  return roles.some(
    (role: any) => typeof role === "string" && role.trim().toLowerCase() === "admin"
  );
}

/**
 * Checks whether the given user object or roles array includes instructor permissions.
 */
export function isUserInstructor(userOrRoles: any): boolean {
  if (!userOrRoles) return false;
  const roles = Array.isArray(userOrRoles)
    ? userOrRoles
    : Array.isArray(userOrRoles.roles)
    ? userOrRoles.roles
    : [];

  return roles.some(
    (role: any) => typeof role === "string" && role.trim().toLowerCase() === "instructor"
  );
}

/**
 * Resolves the primary role label with hierarchy: Admin > Instructor > Student > Client > Member.
 */
export function resolveUserPrimaryRole(roles?: string[] | null): string {
  if (!Array.isArray(roles) || roles.length === 0) {
    return "Member";
  }

  const normalized = roles
    .filter((r) => typeof r === "string")
    .map((r) => r.trim().toLowerCase());

  if (normalized.includes("admin")) return "Admin";
  if (normalized.includes("instructor")) return "Instructor";
  if (normalized.includes("student")) return "Student";
  if (normalized.includes("client")) return "Client";

  const firstRole = roles[0];
  if (typeof firstRole === "string" && firstRole.trim().length > 0) {
    const trimmed = firstRole.trim();
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  }

  return "Member";
}
