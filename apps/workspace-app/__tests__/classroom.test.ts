import { describe, it } from "node:test";
import assert from "node:assert/strict";

// Helper logic mirroring classroom calculation rules
export function calculateCourseProgress(completedCount: number, totalCount: number): number {
  if (!totalCount || totalCount <= 0) return 0;
  const raw = Math.round((completedCount / totalCount) * 100);
  return Math.min(Math.max(raw, 0), 100);
}

export function isCourseCertificateEligible(completedCount: number, totalCount: number): boolean {
  if (!totalCount || totalCount <= 0) return false;
  return completedCount >= totalCount;
}

export function getNextTierCourseRecommendations(
  currentLevel: string,
  courses: Array<{ id: string | number; title: string; level?: string }>
) {
  const normalizedLevel = currentLevel || "Beginner";
  const results: Array<{ level: string; course: any }> = [];

  if (normalizedLevel === "Beginner") {
    const intermediate = courses.find((c) => c.level === "Intermediate");
    if (intermediate) results.push({ level: "Intermediate", course: intermediate });
  } else if (normalizedLevel === "Intermediate") {
    const advance = courses.find((c) => c.level === "Advance");
    if (advance) results.push({ level: "Advance", course: advance });
  }

  return results;
}

describe("LMS Course Classroom Progression Suite", () => {
  it("calculateCourseProgress: should accurately compute completion percentage", () => {
    assert.equal(calculateCourseProgress(2, 4), 50);
    assert.equal(calculateCourseProgress(3, 4), 75);
    assert.equal(calculateCourseProgress(4, 4), 100);
    assert.equal(calculateCourseProgress(0, 4), 0);
  });

  it("calculateCourseProgress: should clamp percentage between 0 and 100", () => {
    assert.equal(calculateCourseProgress(-1, 4), 0);
    assert.equal(calculateCourseProgress(10, 4), 100);
  });

  it("calculateCourseProgress: should handle zero or invalid total sessions safely", () => {
    assert.equal(calculateCourseProgress(0, 0), 0);
    assert.equal(calculateCourseProgress(2, 0), 0);
    assert.equal(calculateCourseProgress(2, -5), 0);
  });

  it("isCourseCertificateEligible: should return true only when all sessions are finished", () => {
    assert.equal(isCourseCertificateEligible(4, 4), true);
    assert.equal(isCourseCertificateEligible(5, 4), true);
    assert.equal(isCourseCertificateEligible(3, 4), false);
    assert.equal(isCourseCertificateEligible(0, 4), false);
    assert.equal(isCourseCertificateEligible(0, 0), false);
  });

  it("getNextTierCourseRecommendations: should recommend Intermediate for Beginner students", () => {
    const sampleCatalog = [
      { id: "c1", title: "Blender 3D Essentials", level: "Beginner" },
      { id: "c2", title: "Unreal Engine Masterclass", level: "Intermediate" },
      { id: "c3", title: "Houdini FX Simulation", level: "Advance" },
    ];

    const recommendations = getNextTierCourseRecommendations("Beginner", sampleCatalog);
    assert.equal(recommendations.length, 1);
    assert.equal(recommendations[0].level, "Intermediate");
    assert.equal(recommendations[0].course.title, "Unreal Engine Masterclass");
  });

  it("getNextTierCourseRecommendations: should recommend Advance for Intermediate students", () => {
    const sampleCatalog = [
      { id: "c1", title: "Blender 3D Essentials", level: "Beginner" },
      { id: "c2", title: "Unreal Engine Masterclass", level: "Intermediate" },
      { id: "c3", title: "Houdini FX Simulation", level: "Advance" },
    ];

    const recommendations = getNextTierCourseRecommendations("Intermediate", sampleCatalog);
    assert.equal(recommendations.length, 1);
    assert.equal(recommendations[0].level, "Advance");
    assert.equal(recommendations[0].course.title, "Houdini FX Simulation");
  });

  it("getNextTierCourseRecommendations: should return empty array for Advance tier or when no match found", () => {
    const sampleCatalog = [
      { id: "c1", title: "Blender 3D Essentials", level: "Beginner" },
    ];

    const advanceRecs = getNextTierCourseRecommendations("Advance", sampleCatalog);
    assert.equal(advanceRecs.length, 0);

    const missingIntermediate = getNextTierCourseRecommendations("Beginner", sampleCatalog);
    assert.equal(missingIntermediate.length, 0);
  });
});
