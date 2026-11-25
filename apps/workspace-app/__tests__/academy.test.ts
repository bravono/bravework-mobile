import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ACADEMY_COURSES_CATALOG,
  ACADEMY_CAREER_TRACKS,
  ACADEMY_LEARNING_FORMATS,
  ACADEMY_SCHEDULE_OPTIONS,
  ACADEMY_PAYMENT_OPTIONS,
  TUITION_PRESETS_BY_CURRENCY,
  ACADEMY_ALUMNI_SHOWCASE,
  normalizeBackendCourse,
  composeBundlesFromCourses,
  filterAcademyCourses,
  filterAcademyBundles,
} from "../utils/academyData";

describe("Academy Data Catalog and Configuration", () => {
  describe("ACADEMY_COURSES_CATALOG", () => {
    it("should contain all primary academy courses", () => {
      assert.ok(ACADEMY_COURSES_CATALOG.length >= 30);

      const courseTitles = ACADEMY_COURSES_CATALOG.map((c) => c.title);
      assert.ok(courseTitles.includes("Build Your First Ready to Play Game with Unity"));
      assert.ok(courseTitles.includes("AI-Powered Web Launch: Build & Deploy Your First Website"));
      assert.ok(courseTitles.includes("AI-Powered UI/UX Foundations: From Prompt to Clickable Prototype"));
      assert.ok(courseTitles.includes("From Zero to Confident: Master Computer Basics"));
      assert.ok(courseTitles.includes("Build Your First Private Productivity Assistant"));
      assert.ok(courseTitles.includes("3D Engineering Mastery Bootcamp: Win More Tenders with Blender"));
    });

    it("should have unique IDs for every course", () => {
      const ids = ACADEMY_COURSES_CATALOG.map((c) => c.id);
      const uniqueIds = new Set(ids);
      assert.equal(ids.length, uniqueIds.size);
    });

    it("should provide valid pricing, instructor, and syllabus modules for every course", () => {
      for (const course of ACADEMY_COURSES_CATALOG) {
        assert.ok(course.title.length > 0, `Course ${course.id} missing title`);
        assert.ok(course.category.length > 0, `Course ${course.id} missing category`);
        assert.ok(course.description.length > 0, `Course ${course.id} missing description`);
        assert.ok(course.instructor.length > 0, `Course ${course.id} missing instructor`);
        assert.ok(course.instructorRole.length > 0, `Course ${course.id} missing instructor role`);
        assert.ok(course.skillsLearned.length > 0, `Course ${course.id} missing skillsLearned`);
        assert.ok(course.software.length > 0, `Course ${course.id} missing software`);
        assert.ok(course.syllabusModules.length > 0, `Course ${course.id} missing syllabusModules`);
        assert.ok(course.chaptersCount > 0, `Course ${course.id} invalid chaptersCount`);
      }
    });

    it("should provide detailed module topics in syllabus", () => {
      const unityCourse = ACADEMY_COURSES_CATALOG.find((c) =>
        c.title.includes("Build Your First Ready to Play Game with Unity")
      );
      assert.ok(unityCourse);
      assert.ok(unityCourse.syllabusModules.length >= 4);

      for (const mod of unityCourse.syllabusModules) {
        assert.ok(mod.title.length > 0);
        assert.ok(mod.description.length > 0);
        assert.ok(mod.topics.length > 0);
        assert.ok(mod.lessonsCount > 0);
      }
    });
  });

  describe("ACADEMY_CAREER_TRACKS", () => {
    it("should contain multiple career bundle tracks with discounts", () => {
      assert.ok(ACADEMY_CAREER_TRACKS.length >= 3);
      for (const track of ACADEMY_CAREER_TRACKS) {
        assert.ok(track.title.length > 0);
        assert.ok(track.coursesIncluded.length >= 2);
        assert.ok(track.discountPercentage > 0);
        assert.match(track.bundlePrice, /₦/);
        assert.match(track.bundlePriceUSD, /\$/);
        assert.ok(track.careerOutcomes.length > 0);
      }
    });
  });

  describe("ACADEMY_LEARNING_FORMATS", () => {
    it("should provide 3 distinct learning formats", () => {
      assert.equal(ACADEMY_LEARNING_FORMATS.length, 3);
      const formatIds = ACADEMY_LEARNING_FORMATS.map((f) => f.id);
      assert.ok(formatIds.includes("live-cohort"));
      assert.ok(formatIds.includes("self-paced"));
      assert.ok(formatIds.includes("mentorship"));
    });
  });

  describe("ACADEMY_SCHEDULE_OPTIONS and ACADEMY_PAYMENT_OPTIONS", () => {
    it("should provide valid schedule choices", () => {
      assert.ok(ACADEMY_SCHEDULE_OPTIONS.length >= 3);
      for (const opt of ACADEMY_SCHEDULE_OPTIONS) {
        assert.ok(opt.label.length > 0);
        assert.ok(opt.description.length > 0);
      }
    });

    it("should provide full, split, and scholarship payment options", () => {
      assert.equal(ACADEMY_PAYMENT_OPTIONS.length, 3);
      const payIds = ACADEMY_PAYMENT_OPTIONS.map((p) => p.id);
      assert.ok(payIds.includes("full"));
      assert.ok(payIds.includes("split"));
      assert.ok(payIds.includes("scholarship"));
    });
  });

  describe("TUITION_PRESETS_BY_CURRENCY", () => {
    it("should support NGN, USD, GBP, and EUR presets", () => {
      assert.ok(TUITION_PRESETS_BY_CURRENCY.NGN.length > 0);
      assert.ok(TUITION_PRESETS_BY_CURRENCY.USD.length > 0);
      assert.ok(TUITION_PRESETS_BY_CURRENCY.GBP.length > 0);
      assert.ok(TUITION_PRESETS_BY_CURRENCY.EUR.length > 0);
    });
  });

  describe("ACADEMY_ALUMNI_SHOWCASE", () => {
    it("should provide student showcase projects", () => {
      assert.ok(ACADEMY_ALUMNI_SHOWCASE.length >= 3);
      for (const alum of ACADEMY_ALUMNI_SHOWCASE) {
        assert.ok(alum.studentName.length > 0);
        assert.ok(alum.projectTitle.length > 0);
        assert.ok(alum.courseName.length > 0);
        assert.ok(alum.tools.length > 0);
        assert.ok(alum.achievement.length > 0);
      }
    });
  });

  describe("normalizeBackendCourse", () => {
    it("should normalize backend course with kobo price, instructor names, and tags", () => {
      const rawBackendCourse = {
        id: 101,
        title: "Advanced 3D Animation Pipeline",
        description: "Deep dive into character animation rigs and facial mocap.",
        category: "3D Animation",
        level: "Intermediate",
        firstName: "Tunde",
        lastName: "Kelani",
        bio: "Director & CGI Master",
        price: 4500000, // 45,000 NGN in kobo
        duration: "10 Weeks",
        tags: ["Blender", "Character Animation", "Lip Sync"],
        software: ["Blender", "DaVinci Resolve"],
        enrollmentCount: 142,
      };

      const normalized = normalizeBackendCourse(rawBackendCourse);
      assert.equal(normalized.id, "101");
      assert.equal(normalized.title, "Advanced 3D Animation Pipeline");
      assert.equal(normalized.price, "₦45,000");
      assert.equal(normalized.instructor, "Tunde Kelani");
      assert.equal(normalized.instructorRole, "Director & CGI Master");
      assert.equal(normalized.level, "Intermediate");
      assert.equal(normalized.enrolledCount, 142);
      assert.deepEqual(normalized.software, ["Blender", "DaVinci Resolve"]);
      assert.deepEqual(normalized.skillsLearned, ["Blender", "Character Animation", "Lip Sync"]);
      assert.equal(normalized.iconName, "Sparkles");
    });
  });

  describe("composeBundlesFromCourses", () => {
    it("should compose multi-course bundle when courses contain childCourseIds", () => {
      const mockRawCourses = [
        {
          id: 1,
          title: "Blender 3D Fundamentals",
          price_in_kobo: 3000000,
          childCourseIds: [2, 3],
          category: "3D Animation",
        },
        {
          id: 2,
          title: "Blender Character Rigging",
          price_in_kobo: 4000000,
          childCourseIds: [],
          category: "3D Animation",
        },
        {
          id: 3,
          title: "Blender Cloth & Simulation",
          price_in_kobo: 3500000,
          childCourseIds: [],
          category: "3D Animation",
        },
      ];

      const normalized = mockRawCourses.map((r) => normalizeBackendCourse(r));
      const bundles = composeBundlesFromCourses(normalized, mockRawCourses);

      assert.ok(bundles.length >= 1);
      const parentBundle = bundles.find((b) => b.id === "bundle-1");
      assert.ok(parentBundle);
      assert.equal(parentBundle.title, "Complete Blender 3D Fundamentals Path");
      assert.equal(parentBundle.coursesIncluded.length, 3);
      assert.ok(parentBundle.coursesIncluded.includes("Blender 3D Fundamentals"));
      assert.ok(parentBundle.coursesIncluded.includes("Blender Character Rigging"));
      assert.ok(parentBundle.coursesIncluded.includes("Blender Cloth & Simulation"));
      assert.equal(parentBundle.discountPercentage, 20); // 3 courses -> 20% discount
      assert.equal(parentBundle.originalPrice, "₦105,000");
      assert.equal(parentBundle.bundlePrice, "₦84,000");
    });

    it("should fallback to default bundle tracks if no courses have childCourseIds", () => {
      const mockRawCourses = [
        { id: 10, title: "Standalone Course 1", childCourseIds: [] },
        { id: 11, title: "Standalone Course 2", childCourseIds: [] },
      ];
      const normalized = mockRawCourses.map((r) => normalizeBackendCourse(r));
      const bundles = composeBundlesFromCourses(normalized, mockRawCourses);

      assert.ok(bundles.length >= 3);
    });
  });

  describe("filterAcademyCourses", () => {
    it("should return all courses when no query or filter is applied", () => {
      const results = filterAcademyCourses(ACADEMY_COURSES_CATALOG, "", "All", "All");
      assert.equal(results.length, ACADEMY_COURSES_CATALOG.length);
    });

    it("should filter courses by search term in title, instructor, or tools", () => {
      const unityResults = filterAcademyCourses(ACADEMY_COURSES_CATALOG, "Unity");
      assert.ok(unityResults.length > 0);
      assert.ok(unityResults.every((c) =>
        c.title.toLowerCase().includes("unity") ||
        c.software.some((s) => s.toLowerCase().includes("unity")) ||
        c.description.toLowerCase().includes("unity")
      ));

      const blenderResults = filterAcademyCourses(ACADEMY_COURSES_CATALOG, "Blender");
      assert.ok(blenderResults.length > 0);
    });

    it("should filter courses by category and level", () => {
      const beginnerResults = filterAcademyCourses(ACADEMY_COURSES_CATALOG, "", "All", "Beginner");
      assert.ok(beginnerResults.length > 0);
      assert.ok(beginnerResults.every((c) => c.level === "Beginner"));

      const softwareDevResults = filterAcademyCourses(
        ACADEMY_COURSES_CATALOG,
        "",
        "Software Development",
        "All"
      );
      assert.ok(softwareDevResults.length > 0);
      assert.ok(softwareDevResults.every((c) => c.category === "Software Development"));
    });

    it("should return empty array when query does not match any course", () => {
      const noResults = filterAcademyCourses(
        ACADEMY_COURSES_CATALOG,
        "NonExistentCourseXYZ12345"
      );
      assert.equal(noResults.length, 0);
    });

    it("should filter out kids courses when audience is adult", () => {
      const adultResults = filterAcademyCourses(ACADEMY_COURSES_CATALOG, "", "All", "All", "adult");
      assert.ok(adultResults.every((c) => !c.isForKids));
      assert.equal(adultResults.some((c) => c.isForKids), false);
    });

    it("should filter only kids courses when audience is kids", () => {
      const kidsResults = filterAcademyCourses(ACADEMY_COURSES_CATALOG, "", "All", "All", "kids");
      assert.ok(kidsResults.length > 0);
      assert.ok(kidsResults.every((c) => c.isForKids));
    });
  });

  describe("filterAcademyBundles", () => {
    it("should return all bundles when no query or filter is applied", () => {
      const results = filterAcademyBundles(ACADEMY_CAREER_TRACKS, "", "All");
      assert.equal(results.length, ACADEMY_CAREER_TRACKS.length);
    });

    it("should filter bundles by keyword in title, tagline, or coursesIncluded", () => {
      const unityBundles = filterAcademyBundles(ACADEMY_CAREER_TRACKS, "Unity");
      assert.ok(unityBundles.length > 0);
      assert.ok(unityBundles.every((b) =>
        b.title.toLowerCase().includes("unity") ||
        b.coursesIncluded.some((c) => c.toLowerCase().includes("unity"))
      ));
    });

    it("should filter bundles by category discipline", () => {
      const gameBundles = filterAcademyBundles(ACADEMY_CAREER_TRACKS, "", "Game Dev");
      assert.ok(gameBundles.length > 0);
    });

    it("should return empty array when query does not match any bundle", () => {
      const noResults = filterAcademyBundles(
        ACADEMY_CAREER_TRACKS,
        "SuperRandomBundleKeywordNotFound999"
      );
      assert.equal(noResults.length, 0);
    });
  });
});
