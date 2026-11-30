import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  resolveEpisodeMetadata,
  resolveQuizQuestions,
  calculateQuizScore,
  evaluateUnlockedBadges,
  createInitialChildProfile,
  DEFAULT_EPISODES,
  DEFAULT_CHILD_PROFILES,
  normalizeKidCourse,
  filterKidCourses,
  isKidsAudienceCourse,
  KidEpisode,
  ChildProfile,
} from "../utils/kidsData";

describe("Kids App Multilingual & Quiz Engine Suite", () => {
  const sampleEpisode: KidEpisode = DEFAULT_EPISODES[0]; // ep-1: Quest for A, B, C

  describe("resolveEpisodeMetadata", () => {
    it("should resolve metadata in English", () => {
      const meta = resolveEpisodeMetadata(sampleEpisode, "en");
      assert.equal(meta.title, "Quest for A, B, C");
      assert.equal(meta.topic, "Alphabet & Phonics");
      assert.ok(meta.youtubeId);
    });

    it("should resolve metadata in Hausa, Igbo, and Yoruba", () => {
      const haMeta = resolveEpisodeMetadata(sampleEpisode, "ha");
      assert.equal(haMeta.title, "Neman Haruffan A, B, C");
      assert.equal(haMeta.topic, "Haruffa da Sauti");

      const igMeta = resolveEpisodeMetadata(sampleEpisode, "ig");
      assert.equal(igMeta.title, "Ichota Mkpuruokwu A, B, C");
      assert.equal(igMeta.topic, "Mkpuruokwu na Uda");

      const yoMeta = resolveEpisodeMetadata(sampleEpisode, "yo");
      assert.equal(yoMeta.title, "Iwadi Alifabeeti A, B, D");
      assert.equal(yoMeta.topic, "Alifabeeti ati Iro Leta");
    });
  });

  describe("resolveQuizQuestions", () => {
    it("should resolve localized quiz questions and options", () => {
      const enQuestions = resolveQuizQuestions(sampleEpisode, "en");
      assert.equal(enQuestions.length, 3);
      assert.equal(enQuestions[0].question, "Which letter comes first in the alphabet?");
      assert.deepEqual(enQuestions[0].options, ["Letter B", "Letter A", "Letter C", "Letter Z"]);
      assert.equal(enQuestions[0].correctOptionIndex, 1);

      const haQuestions = resolveQuizQuestions(sampleEpisode, "ha");
      assert.equal(haQuestions[0].question, "Wane harafi ne na farko a cikin jerin haruffa?");
      assert.deepEqual(haQuestions[0].options, ["Haraf B", "Haraf A", "Haraf C", "Haraf Z"]);
    });
  });

  describe("calculateQuizScore", () => {
    it("should calculate 100% score with 3 stars", () => {
      const res = calculateQuizScore(3, 3);
      assert.equal(res.scorePercent, 100);
      assert.equal(res.starsAwarded, 3);
      assert.equal(res.passed, true);
    });

    it("should calculate 2 stars for passing score above 65%", () => {
      const res = calculateQuizScore(3, 2);
      assert.equal(res.scorePercent, 67);
      assert.equal(res.starsAwarded, 2);
      assert.equal(res.passed, true);
    });

    it("should fail score when below 60%", () => {
      const res = calculateQuizScore(3, 1);
      assert.equal(res.scorePercent, 33);
      assert.equal(res.passed, false);
    });

    it("should handle edge cases safely", () => {
      assert.equal(calculateQuizScore(0, 0).scorePercent, 0);
      assert.equal(calculateQuizScore(5, -1).scorePercent, 0);
    });
  });

  describe("evaluateUnlockedBadges", () => {
    it("should unlock episode-specific badge upon quiz completion", () => {
      const profile: ChildProfile = {
        id: "p1",
        name: "Test Explorer",
        ageGroup: "4-6",
        avatar: "Lion",
        preferredLanguage: "en",
        completedLessons: [],
        quizScores: {},
        stars: 0,
        unlockedBadges: [],
      };

      const newBadges = evaluateUnlockedBadges(profile, "ep-1", "en");
      assert.deepEqual(newBadges, ["badge-alphabet"]);
    });

    it("should award Nigerian Language Hero badge when quiz is taken in indigenous language", () => {
      const profile: ChildProfile = {
        id: "p1",
        name: "Test Explorer",
        ageGroup: "4-6",
        avatar: "Lion",
        preferredLanguage: "ha",
        completedLessons: ["ep-1"],
        quizScores: { "ep-1": 100 },
        stars: 3,
        unlockedBadges: ["badge-alphabet"],
      };

      const newBadges = evaluateUnlockedBadges(profile, "ep-2", "ha");
      assert.ok(newBadges.includes("badge-numbers"));
      assert.ok(newBadges.includes("badge-polyglot"));
    });

    it("should not duplicate already unlocked badges", () => {
      const profile: ChildProfile = {
        id: "p1",
        name: "Test Explorer",
        ageGroup: "4-6",
        avatar: "Lion",
        preferredLanguage: "en",
        completedLessons: ["ep-1"],
        quizScores: { "ep-1": 100 },
        stars: 3,
        unlockedBadges: ["badge-alphabet", "badge-polyglot"],
      };

      const newBadges = evaluateUnlockedBadges(profile, "ep-1", "ha");
      assert.equal(newBadges.length, 0);
    });
  });

  describe("createInitialChildProfile", () => {
    it("should initialize a new child profile with unique ID", () => {
      const profile = createInitialChildProfile("Chidi", "7-9", "Rocket", "ig");
      assert.equal(profile.name, "Chidi");
      assert.equal(profile.ageGroup, "7-9");
      assert.equal(profile.avatar, "Rocket");
      assert.equal(profile.preferredLanguage, "ig");
      assert.equal(profile.stars, 0);
      assert.equal(profile.completedLessons.length, 0);
      assert.ok(profile.id.startsWith("child_"));
    });
  });

  describe("Kids Courses Catalog & Normalizer", () => {
    it("should normalize raw backend course into KidCourse format", () => {
      const raw = {
        id: 101,
        title: "3D Animation Training for Kids",
        description: "Fun 3D modeling for children",
        category: "3D Animation",
        price_in_kobo: 250000,
        duration: "2-4 Weeks",
        software: ["Blender 4.3"],
        tags: ["3D Modeling", "Animation"],
        is_for_kids: true,
      };

      const normalized = normalizeKidCourse(raw);
      assert.equal(normalized.id, "101");
      assert.equal(normalized.title, "3D Animation Training for Kids");
      assert.equal(normalized.price, "₦2,500");
      assert.equal(normalized.ageGroup, "");
      assert.equal(normalized.isForKids, true);
      assert.deepEqual(normalized.tools, ["Blender 4.3"]);
      assert.deepEqual(normalized.skills, ["3D Modeling", "Animation"]);
    });

    it("should handle free course pricing and fallback fields gracefully", () => {
      const raw = {
        id: 102,
        title: "Kids Game Creator with Godot",
        price_in_kobo: 0,
        is_for_kids: true,
      };

      const normalized = normalizeKidCourse(raw);
      assert.equal(normalized.price, "Free");
      assert.equal(normalized.isForKids, true);
      // No invented tools or skills: empty stays empty
      assert.equal(normalized.tools.length, 0);
      assert.equal(normalized.skills.length, 0);
    });

    it("should not mark an adult course as a kids course", () => {
      const adultRow = { id: 103, title: "Advanced Unreal Engine 5", is_for_kids: false };
      assert.equal(normalizeKidCourse(adultRow).isForKids, false);
      assert.equal(isKidsAudienceCourse(adultRow), false);

      // A row with no audience flag at all is not a kids course either
      const unflagged = { id: 104, title: "Untagged Course" };
      assert.equal(normalizeKidCourse(unflagged).isForKids, false);
      assert.equal(isKidsAudienceCourse(unflagged), false);

      assert.equal(isKidsAudienceCourse({ id: 105, isForKids: true }), true);
      assert.equal(isKidsAudienceCourse({ id: 106, is_for_kids: true }), true);
    });
  });

  describe("filterKidCourses", () => {
    const courses = [
      normalizeKidCourse({
        id: 201,
        title: "3D Animation for Kids",
        description: "Model and animate your own characters",
        category: "3D Animation",
        age_group: "7-9",
        software: ["Blender"],
        tags: ["Modeling"],
        is_for_kids: true,
      }),
      normalizeKidCourse({
        id: 202,
        title: "Arcade Game Creator",
        description: "Build a space shooter with Godot",
        category: "Game Development",
        age_group: "10-12",
        software: ["Godot"],
        tags: ["Coding"],
        is_for_kids: true,
      }),
    ];

    it("returns every course for an empty or whitespace query", () => {
      assert.equal(filterKidCourses(courses, "").length, 2);
      assert.equal(filterKidCourses(courses, "   ").length, 2);
      assert.equal(filterKidCourses(courses).length, 2);
    });

    it("matches title, description, category, age group, skills and tools", () => {
      assert.deepEqual(filterKidCourses(courses, "animation").map((c) => c.id), ["201"]);
      assert.deepEqual(filterKidCourses(courses, "space shooter").map((c) => c.id), ["202"]);
      assert.deepEqual(filterKidCourses(courses, "game development").map((c) => c.id), ["202"]);
      assert.deepEqual(filterKidCourses(courses, "7-9").map((c) => c.id), ["201"]);
      assert.deepEqual(filterKidCourses(courses, "coding").map((c) => c.id), ["202"]);
      assert.deepEqual(filterKidCourses(courses, "blender").map((c) => c.id), ["201"]);
    });

    it("is case-insensitive and returns nothing when there is no match", () => {
      assert.equal(filterKidCourses(courses, "BLENDER").length, 1);
      assert.equal(filterKidCourses(courses, "quantum physics").length, 0);
    });
  });
});
