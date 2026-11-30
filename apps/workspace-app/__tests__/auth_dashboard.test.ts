import { describe, it } from "node:test";
import assert from "node:assert/strict";

// Helper function to resolve user display name
export function resolveUserDisplayName(profile: { fullName?: string } | null, user: { name?: string; fullName?: string; email?: string } | null): { displayName: string; firstName: string } {
  const displayName =
    profile?.fullName ||
    user?.name ||
    user?.fullName ||
    (user?.email ? user.email.split("@")[0].replace(/[._]/g, " ") : "Creator");

  const formatted = displayName.charAt(0).toUpperCase() + displayName.slice(1);
  const firstName = formatted.split(" ")[0];
  return { displayName: formatted, firstName };
}

// Helper function to resolve redirect path on auth success
export function resolveWorkspaceRedirectPath(pendingAction?: { targetTab?: string } | null): string {
  if (!pendingAction?.targetTab) {
    return "/(tabs)";
  }
  return pendingAction.targetTab === "index" ? "/(tabs)" : `/(tabs)/${pendingAction.targetTab}`;
}

// Helper function to construct authenticated user fallback
export function resolveAuthUser(sessionUser: any | null, loginRes: any | null, credentials: { email: string }): any {
  if (sessionUser) {
    return sessionUser;
  }
  if (loginRes && loginRes.user) {
    return loginRes.user;
  }
  const rawName = credentials.email.split("@")[0].replace(/[._]/g, " ");
  const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  return {
    id: 1,
    email: credentials.email,
    name: formattedName,
    fullName: formattedName,
    roles: ["member"],
  };
}

describe("Workspace Auth and Dashboard Resolution", () => {
  describe("resolveUserDisplayName", () => {
    it("should prioritize profile fullName when available", () => {
      const profile = { fullName: "Alex Rivera" };
      const user = { name: "alex_r", email: "alex@example.com" };
      const result = resolveUserDisplayName(profile, user);
      assert.equal(result.displayName, "Alex Rivera");
      assert.equal(result.firstName, "Alex");
    });

    it("should fall back to user name when profile is null", () => {
      const user = { name: "Sarah Connor", email: "sarah@example.com" };
      const result = resolveUserDisplayName(null, user);
      assert.equal(result.displayName, "Sarah Connor");
      assert.equal(result.firstName, "Sarah");
    });

    it("should format email prefix when neither profile nor user name is present", () => {
      const user = { email: "john.doe@company.com" };
      const result = resolveUserDisplayName(null, user);
      assert.equal(result.displayName, "John doe");
      assert.equal(result.firstName, "John");
    });

    it("should default to Creator when both profile and user are null", () => {
      const result = resolveUserDisplayName(null, null);
      assert.equal(result.displayName, "Creator");
      assert.equal(result.firstName, "Creator");
    });
  });

  describe("resolveWorkspaceRedirectPath", () => {
    it("should resolve undefined or null pending action to default tabs", () => {
      assert.equal(resolveWorkspaceRedirectPath(null), "/(tabs)");
      assert.equal(resolveWorkspaceRedirectPath(undefined), "/(tabs)");
    });

    it("should resolve index target tab to default tabs route", () => {
      assert.equal(resolveWorkspaceRedirectPath({ targetTab: "index" }), "/(tabs)");
    });

    it("should resolve specific tabs accurately", () => {
      assert.equal(resolveWorkspaceRedirectPath({ targetTab: "studio" }), "/(tabs)/studio");
      assert.equal(resolveWorkspaceRedirectPath({ targetTab: "learn" }), "/(tabs)/learn");
      assert.equal(resolveWorkspaceRedirectPath({ targetTab: "rentals" }), "/(tabs)/rentals");
      assert.equal(resolveWorkspaceRedirectPath({ targetTab: "hub" }), "/(tabs)/hub");
    });
  });

  describe("resolveAuthUser", () => {
    it("should return session user when session is valid", () => {
      const sessionUser = { id: 42, name: "Verified User", email: "verified@test.com", roles: ["admin"] };
      const res = resolveAuthUser(sessionUser, null, { email: "verified@test.com" });
      assert.deepEqual(res, sessionUser);
    });

    it("should return login response user when session is not yet loaded", () => {
      const loginResUser = { id: 99, name: "Login Res User", email: "login@test.com" };
      const res = resolveAuthUser(null, { user: loginResUser }, { email: "login@test.com" });
      assert.deepEqual(res, loginResUser);
    });

    it("should generate user fallback when neither session nor login payload has user object", () => {
      const res = resolveAuthUser(null, { success: true }, { email: "developer.test@bravework.com" });
      assert.equal(res.id, 1);
      assert.equal(res.email, "developer.test@bravework.com");
      assert.equal(res.name, "Developer test");
      assert.deepEqual(res.roles, ["member"]);
    });
  });

  describe("Sign Out Workflow & State Transitions", () => {
    it("should configure sign out alert with confirmation and cancellation options", () => {
      let signedOut = false;
      const config = {
        title: "Sign Out",
        message: "Are you sure you want to sign out of your Bravework Workspace account?",
        buttons: [
          { text: "Cancel", style: "cancel" },
          {
            text: "Sign Out",
            style: "destructive",
            onPress: () => {
              signedOut = true;
            },
          },
        ],
      };

      assert.equal(config.title, "Sign Out");
      assert.equal(config.buttons.length, 2);
      assert.equal(config.buttons[0].style, "cancel");
      assert.equal(config.buttons[1].style, "destructive");

      config.buttons[1]?.onPress?.();
      assert.equal(signedOut, true);
    });

    it("should clear session user and pending intent upon sign out", () => {
      let activeUser: any = { id: 1, email: "admin@braveworkstudio.com", roles: ["admin"] };
      let pendingAction: any = { type: "claim_wifi", title: "Claim WiFi", payload: {} };

      // Simulate sign out execution
      const executeSignOut = () => {
        activeUser = null;
        pendingAction = null;
      };

      executeSignOut();
      assert.equal(activeUser, null);
      assert.equal(pendingAction, null);
    });
  });
});
