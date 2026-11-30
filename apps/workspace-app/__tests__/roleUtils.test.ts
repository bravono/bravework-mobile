import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isUserAdmin,
  isUserInstructor,
  resolveUserPrimaryRole,
} from "../utils/roleUtils";

describe("roleUtils - Role Resolution and Admin Verification", () => {
  describe("isUserAdmin", () => {
    it("should return true when user roles array contains admin in lowercase", () => {
      const user = { id: 1, roles: ["admin", "student"] };
      assert.equal(isUserAdmin(user), true);
    });

    it("should return true when user roles array contains admin in mixed or uppercase", () => {
      const user = { id: 2, roles: ["ADMIN", "member"] };
      assert.equal(isUserAdmin(user), true);
      assert.equal(isUserAdmin({ roles: [" Admin "] }), true);
    });

    it("should return true when passed raw roles array containing admin", () => {
      assert.equal(isUserAdmin(["admin"]), true);
      assert.equal(isUserAdmin(["student", "Admin"]), true);
    });

    it("should return false when roles does not contain admin", () => {
      assert.equal(isUserAdmin({ roles: ["student", "instructor"] }), false);
      assert.equal(isUserAdmin(["member", "client"]), false);
    });

    it("should return false for null, undefined, or empty objects", () => {
      assert.equal(isUserAdmin(null), false);
      assert.equal(isUserAdmin(undefined), false);
      assert.equal(isUserAdmin({}), false);
      assert.equal(isUserAdmin({ roles: [] }), false);
      assert.equal(isUserAdmin({ roles: null }), false);
    });

    it("should handle non-string or malformed role elements gracefully", () => {
      assert.equal(isUserAdmin({ roles: [null, undefined, 123, {}] }), false);
      assert.equal(isUserAdmin({ roles: [null, "admin", 456] }), true);
    });
  });

  describe("isUserInstructor", () => {
    it("should return true when instructor is present", () => {
      assert.equal(isUserInstructor({ roles: ["instructor"] }), true);
      assert.equal(isUserInstructor({ roles: ["INSTRUCTOR"] }), true);
      assert.equal(isUserInstructor(["instructor"]), true);
    });

    it("should return false when instructor is absent or input is null", () => {
      assert.equal(isUserInstructor({ roles: ["student"] }), false);
      assert.equal(isUserInstructor(null), false);
      assert.equal(isUserInstructor({}), false);
    });
  });

  describe("resolveUserPrimaryRole", () => {
    it("should prioritize Admin when multiple roles are present", () => {
      assert.equal(resolveUserPrimaryRole(["student", "admin", "instructor"]), "Admin");
      assert.equal(resolveUserPrimaryRole(["ADMIN", "client"]), "Admin");
    });

    it("should prioritize Instructor over Student and Client", () => {
      assert.equal(resolveUserPrimaryRole(["student", "instructor"]), "Instructor");
      assert.equal(resolveUserPrimaryRole(["client", "instructor"]), "Instructor");
    });

    it("should prioritize Student over Client", () => {
      assert.equal(resolveUserPrimaryRole(["client", "student"]), "Student");
    });

    it("should resolve Client when only client role is present", () => {
      assert.equal(resolveUserPrimaryRole(["client"]), "Client");
    });

    it("should return title-cased custom role when no predefined hierarchy matches", () => {
      assert.equal(resolveUserPrimaryRole(["moderator"]), "Moderator");
      assert.equal(resolveUserPrimaryRole(["PHOTOGRAPHER"]), "Photographer");
    });

    it("should fallback to Member when roles array is empty, null, or undefined", () => {
      assert.equal(resolveUserPrimaryRole([]), "Member");
      assert.equal(resolveUserPrimaryRole(null), "Member");
      assert.equal(resolveUserPrimaryRole(undefined), "Member");
    });
  });
});
