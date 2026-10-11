import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getCourseSharePayload,
  getBundleSharePayload,
  paginateItems,
  shareCourse,
  shareBundle,
} from "../utils/shareUtils";
import {
  ACADEMY_COURSES_CATALOG,
  ACADEMY_CAREER_TRACKS,
} from "../utils/academyData";

describe("Course and Bundle Sharing and Pagination", () => {
  describe("getCourseSharePayload", () => {
    it("should construct valid share payload for standard course", () => {
      const course = {
        id: "course-unity-101",
        title: "Build Your First Ready to Play Game with Unity",
        description: "Step-by-step masterclass taking you from beginner concepts to a full ready-to-play production title.",
        category: "Game Dev",
      };

      const payload = getCourseSharePayload(course);

      assert.equal(
        payload.title,
        "Build Your First Ready to Play Game with Unity | Bravework Studio Academy"
      );
      assert.equal(
        payload.url,
        "https://braveworkstudio.com/academy/courses/unity-101"
      );
      assert.ok(payload.message.includes(course.title));
      assert.ok(payload.message.includes(payload.url));
      assert.ok(payload.message.includes(course.description));
    });

    it("should strip course- prefix from course id correctly", () => {
      const withPrefix = getCourseSharePayload({
        id: "course-vfx-houdini",
        title: "VFX Production",
      });
      assert.equal(
        withPrefix.url,
        "https://braveworkstudio.com/academy/courses/vfx-houdini"
      );

      const withoutPrefix = getCourseSharePayload({
        id: "vfx-houdini",
        title: "VFX Production",
      });
      assert.equal(
        withoutPrefix.url,
        "https://braveworkstudio.com/academy/courses/vfx-houdini"
      );

      const numericId = getCourseSharePayload({
        id: 42,
        title: "Numeric Course",
      });
      assert.equal(
        numericId.url,
        "https://braveworkstudio.com/academy/courses/42"
      );
    });

    it("should truncate long course descriptions to 140 characters snippet", () => {
      const longDesc =
        "This is an extraordinarily extensive description of a masterclass in game programming that exceeds one hundred and forty characters in total length and should be truncated.";
      const course = {
        id: "long-course",
        title: "Extensive Masterclass",
        description: longDesc,
      };

      const payload = getCourseSharePayload(course);
      assert.ok(payload.message.includes("..."));
      assert.ok(payload.message.length > 0);
      assert.ok(!payload.message.includes(longDesc));
    });

    it("should provide fallback snippet when course description is missing", () => {
      const course = {
        id: "no-desc",
        title: "Minimalist Course",
      };

      const payload = getCourseSharePayload(course);
      assert.ok(payload.message.includes("Explore Minimalist Course at Bravework Studio Academy."));
      assert.equal(
        payload.url,
        "https://braveworkstudio.com/academy/courses/no-desc"
      );
    });
  });

  describe("getBundleSharePayload", () => {
    it("should construct valid share payload for bundle with included courses", () => {
      const bundle = {
        id: "bundle-game-development-pathway",
        title: "Game Development Career Track",
        description: "Master Unity, Unreal Engine 5, and C# from fundamentals to AAA level mechanics.",
        coursesIncluded: [
          "Unity Fundamentals",
          "Unreal Engine 5 Core",
          "Advanced C# Mechanics",
        ],
      };

      const payload = getBundleSharePayload(bundle);

      assert.equal(
        payload.title,
        "Game Development Career Track Power Bundle (3 Courses Included) | Bravework Studio Academy"
      );
      assert.equal(
        payload.url,
        "https://braveworkstudio.com/academy/bundles/game-development-pathway"
      );
      assert.ok(payload.message.includes("Game Development Career Track Power Bundle"));
      assert.ok(payload.message.includes("(3 Courses Included)"));
      assert.ok(payload.message.includes(payload.url));
    });

    it("should strip bundle- prefix from id or prefer courseId", () => {
      const withPrefix = getBundleSharePayload({
        id: "bundle-3d-pipeline",
        title: "3D Pipeline",
      });
      assert.equal(
        withPrefix.url,
        "https://braveworkstudio.com/academy/bundles/3d-pipeline"
      );

      const withCourseId = getBundleSharePayload({
        id: "bundle-3d-pipeline",
        courseId: "composed-3d-pipeline",
        title: "3D Pipeline",
      });
      assert.equal(
        withCourseId.url,
        "https://braveworkstudio.com/academy/bundles/composed-3d-pipeline"
      );
    });

    it("should truncate long bundle descriptions to snippet with ellipsis", () => {
      const longDesc =
        "This is a very comprehensive career track pathway description covering multiple semesters of training with mentorship, hardware lab access, and live studio deliverables.";
      const bundle = {
        id: "bundle-long",
        title: "Long Bundle",
        description: longDesc,
      };

      const payload = getBundleSharePayload(bundle);
      assert.ok(payload.message.includes("..."));
      assert.ok(!payload.message.includes(longDesc));
    });

    it("should handle bundle without coursesIncluded list", () => {
      const bundle = {
        id: "bundle-solo",
        title: "Standalone Bundle",
      };

      const payload = getBundleSharePayload(bundle);
      assert.equal(
        payload.title,
        "Standalone Bundle Power Bundle | Bravework Studio Academy"
      );
      assert.ok(payload.message.includes("Master the complete Standalone Bundle path"));
    });
  });

  describe("paginateItems", () => {
    const testItems = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

    it("should paginate items accurately with default 4 items per page", () => {
      const page1 = paginateItems(testItems, 1, 4);
      assert.equal(page1.currentPage, 1);
      assert.equal(page1.totalPages, 3);
      assert.deepEqual(page1.paginatedItems, ["A", "B", "C", "D"]);

      const page2 = paginateItems(testItems, 2, 4);
      assert.equal(page2.currentPage, 2);
      assert.equal(page2.totalPages, 3);
      assert.deepEqual(page2.paginatedItems, ["E", "F", "G", "H"]);

      const page3 = paginateItems(testItems, 3, 4);
      assert.equal(page3.currentPage, 3);
      assert.equal(page3.totalPages, 3);
      assert.deepEqual(page3.paginatedItems, ["I", "J"]);
    });

    it("should clamp requested page within valid boundaries", () => {
      // Requested page beyond total pages
      const clampedHigh = paginateItems(testItems, 99, 4);
      assert.equal(clampedHigh.currentPage, 3);
      assert.deepEqual(clampedHigh.paginatedItems, ["I", "J"]);

      // Requested page below 1
      const clampedLow = paginateItems(testItems, -5, 4);
      assert.equal(clampedLow.currentPage, 1);
      assert.deepEqual(clampedLow.paginatedItems, ["A", "B", "C", "D"]);
    });

    it("should handle empty collection gracefully", () => {
      const emptyResult = paginateItems([], 1, 4);
      assert.equal(emptyResult.currentPage, 1);
      assert.equal(emptyResult.totalPages, 0);
      assert.deepEqual(emptyResult.paginatedItems, []);
    });

    it("should handle perPage boundary values", () => {
      // perPage <= 0 must default to safe 1
      const safeOne = paginateItems(testItems, 1, 0);
      assert.equal(safeOne.totalPages, 10);
      assert.deepEqual(safeOne.paginatedItems, ["A"]);

      // perPage larger than collection
      const allInOne = paginateItems(testItems, 1, 50);
      assert.equal(allInOne.totalPages, 1);
      assert.equal(allInOne.currentPage, 1);
      assert.deepEqual(allInOne.paginatedItems, testItems);
    });

    it("should handle single item arrays", () => {
      const single = paginateItems(["Single Course"], 1, 4);
      assert.equal(single.totalPages, 1);
      assert.equal(single.currentPage, 1);
      assert.deepEqual(single.paginatedItems, ["Single Course"]);
    });
  });

  describe("Real Catalog Share Payload and Pagination Validation", () => {
    it("should generate valid share payloads for all courses in ACADEMY_COURSES_CATALOG", () => {
      assert.ok(ACADEMY_COURSES_CATALOG.length > 0);

      for (const course of ACADEMY_COURSES_CATALOG) {
        const payload = getCourseSharePayload(course);
        assert.ok(payload.title.length > 0);
        assert.ok(payload.message.length > 0);
        assert.ok(payload.url.startsWith("https://braveworkstudio.com/academy/courses/"));
        assert.ok(!payload.url.includes(" "));
      }
    });

    it("should generate valid share payloads for all bundles in ACADEMY_CAREER_TRACKS", () => {
      assert.ok(ACADEMY_CAREER_TRACKS.length > 0);

      for (const bundle of ACADEMY_CAREER_TRACKS) {
        const payload = getBundleSharePayload(bundle);
        assert.ok(payload.title.length > 0);
        assert.ok(payload.message.length > 0);
        assert.ok(payload.url.startsWith("https://braveworkstudio.com/academy/bundles/"));
        assert.ok(!payload.url.includes(" "));
      }
    });

    it("should paginate ACADEMY_CAREER_TRACKS correctly with BUNDLES_PER_PAGE = 4", () => {
      const BUNDLES_PER_PAGE = 4;
      const totalBundles = ACADEMY_CAREER_TRACKS.length;
      const expectedPages = Math.ceil(totalBundles / BUNDLES_PER_PAGE);

      const firstPage = paginateItems(ACADEMY_CAREER_TRACKS, 1, BUNDLES_PER_PAGE);
      assert.equal(firstPage.totalPages, expectedPages);
      assert.equal(firstPage.currentPage, 1);
      assert.equal(firstPage.paginatedItems.length, Math.min(BUNDLES_PER_PAGE, totalBundles));

      if (expectedPages > 1) {
        const secondPage = paginateItems(ACADEMY_CAREER_TRACKS, 2, BUNDLES_PER_PAGE);
        assert.equal(secondPage.currentPage, 2);
        assert.ok(secondPage.paginatedItems.length > 0);
      }
    });

    it("should correctly handle preview limit COURSES_PER_BUNDLE_PREVIEW = 3", () => {
      const COURSES_PER_BUNDLE_PREVIEW = 3;

      for (const bundle of ACADEMY_CAREER_TRACKS) {
        const previewSlice = bundle.coursesIncluded.slice(0, COURSES_PER_BUNDLE_PREVIEW);
        assert.ok(previewSlice.length <= COURSES_PER_BUNDLE_PREVIEW);

        if (bundle.coursesIncluded.length > COURSES_PER_BUNDLE_PREVIEW) {
          const remainingCount = bundle.coursesIncluded.length - COURSES_PER_BUNDLE_PREVIEW;
          assert.ok(remainingCount > 0);
        }
      }
    });
  });

  describe("Native Share Handlers", () => {
    it("should return false when no executor is registered and none is passed", async () => {
      const course = {
        id: "test",
        title: "Test Course",
      };

      const result = await shareCourse(course);
      assert.equal(result, false);
    });

    it("should return true when custom executor succeeds with sharedAction", async () => {
      let passedPayload: any = null;
      const mockExecutor = async (payload: any) => {
        passedPayload = payload;
        return { action: "sharedAction" };
      };

      const course = {
        id: "game-design",
        title: "Game Design Masterclass",
        description: "Learn game design fundamentals.",
      };

      const result = await shareCourse(course, mockExecutor);
      assert.equal(result, true);
      assert.ok(passedPayload);
      assert.equal(passedPayload.title, "Game Design Masterclass | Bravework Studio Academy");

      const bundle = {
        id: "game-track",
        title: "Complete Game Track",
        coursesIncluded: ["C1", "C2"],
      };

      const bundleResult = await shareBundle(bundle, mockExecutor);
      assert.equal(bundleResult, true);
      assert.ok(passedPayload.message.includes("Complete Game Track"));
    });

    it("should return false when user dismisses the native share sheet", async () => {
      const mockDismissed = async () => ({ action: "dismissedAction" });

      const courseResult = await shareCourse({ id: 1, title: "Course 1" }, mockDismissed);
      assert.equal(courseResult, false);

      const bundleResult = await shareBundle({ id: 1, title: "Bundle 1" }, mockDismissed);
      assert.equal(bundleResult, false);
    });

    it("should use registered share handler when setNativeShareHandler is called", async () => {
      const { setNativeShareHandler } = await import("../utils/shareUtils");
      let called = false;
      const registeredHandler = async () => {
        called = true;
        return { action: "sharedAction" };
      };

      setNativeShareHandler(registeredHandler);
      const res = await shareCourse({ id: "reg-test", title: "Registered Test" });
      assert.equal(res, true);
      assert.equal(called, true);

      // Clean up
      setNativeShareHandler(null);
    });

    it("should return false gracefully if executor throws an exception", async () => {
      const throwingExecutor = async () => {
        throw new Error("Native share dialog failed");
      };

      const courseResult = await shareCourse({ id: "err", title: "Error Course" }, throwingExecutor);
      assert.equal(courseResult, false);

      const bundleResult = await shareBundle({ id: "err", title: "Error Bundle" }, throwingExecutor);
      assert.equal(bundleResult, false);
    });
  });
});
