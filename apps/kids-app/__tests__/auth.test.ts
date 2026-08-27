import { describe, it } from "node:test";
import assert from "node:assert/strict";

// Helper function to resolve redirection path from pending target tab
function getRedirectPath(targetTab?: string): string {
  if (!targetTab) {
    return "/(tabs)";
  }
  return targetTab === "index" ? "/(tabs)" : "/(tabs)/" + targetTab;
}

describe("Kids App Auth Redirect Resolver", () => {
  it("should resolve undefined target tab to default tabs route", () => {
    const path = getRedirectPath();
    assert.equal(path, "/(tabs)");
  });

  it("should resolve index target tab to default tabs route", () => {
    const path = getRedirectPath("index");
    assert.equal(path, "/(tabs)");
  });

  it("should resolve rentals target tab to rentals tabs route", () => {
    const path = getRedirectPath("rentals");
    assert.equal(path, "/(tabs)/rentals");
  });

  it("should resolve learn target tab to learn tabs route", () => {
    const path = getRedirectPath("learn");
    assert.equal(path, "/(tabs)/learn");
  });

  it("should resolve hub target tab to hub tabs route", () => {
    const path = getRedirectPath("hub");
    assert.equal(path, "/(tabs)/hub");
  });

  it("should resolve parents target tab to parents tabs route", () => {
    const path = getRedirectPath("parents");
    assert.equal(path, "/(tabs)/parents");
  });
});
