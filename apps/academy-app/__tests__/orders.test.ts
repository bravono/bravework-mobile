import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatFileSize,
  getFileCategory,
  classifyOrderFiles,
  calculateRemainingOrderBalance,
} from "../utils/orderUtils";
import { OrderFile } from "../types/dashboard";

describe("Studio Order Deliverables & File Utilities Suite", () => {
  describe("formatFileSize", () => {
    it("should format bytes into human-readable strings (KB, MB, GB)", () => {
      assert.equal(formatFileSize(500), "500 B");
      assert.equal(formatFileSize(1024), "1 KB");
      assert.equal(formatFileSize(204800), "200 KB");
      assert.equal(formatFileSize(1048576), "1.0 MB");
      assert.equal(formatFileSize(45200000), "43.1 MB");
      assert.equal(formatFileSize(1073741824), "1.0 GB");
      assert.equal(formatFileSize(3221225472), "3.0 GB");
    });

    it("should handle strings, zero, and edge cases safely", () => {
      assert.equal(formatFileSize(0), "0 KB");
      assert.equal(formatFileSize(-100), "0 KB");
      assert.equal(formatFileSize(undefined), "0 KB");
      assert.equal(formatFileSize(null), "0 KB");
      assert.equal(formatFileSize("1048576"), "1.0 MB");
    });
  });

  describe("getFileCategory", () => {
    it("should classify 3D model formats correctly", () => {
      assert.equal(getFileCategory("character_model.blend"), "3d");
      assert.equal(getFileCategory("rigged_mesh.fbx"), "3d");
      assert.equal(getFileCategory("sculpture.obj"), "3d");
      assert.equal(getFileCategory("game_asset.gltf"), "3d");
      assert.equal(getFileCategory("optimized.glb"), "3d");
    });

    it("should classify videos, animations, and renders correctly", () => {
      assert.equal(getFileCategory("final_render.mp4"), "video");
      assert.equal(getFileCategory("alpha_pass.mov"), "video");
      assert.equal(getFileCategory("comp.avi"), "video");
    });

    it("should classify images and high dynamic range textures", () => {
      assert.equal(getFileCategory("texture_diffuse.png"), "image");
      assert.equal(getFileCategory("environment_lighting.exr"), "image");
      assert.equal(getFileCategory("concept_art.jpg"), "image");
      assert.equal(getFileCategory("source_layer.psd"), "image");
    });

    it("should classify documents, archives, and audio stems", () => {
      assert.equal(getFileCategory("brief.pdf"), "document");
      assert.equal(getFileCategory("script.docx"), "document");
      assert.equal(getFileCategory("all_assets.zip"), "archive");
      assert.equal(getFileCategory("source_files.rar"), "archive");
      assert.equal(getFileCategory("soundtrack.wav"), "audio");
      assert.equal(getFileCategory("voiceover.mp3"), "audio");
    });

    it("should fallback to other for unknown extensions", () => {
      assert.equal(getFileCategory("unknown_binary.bin"), "other");
      assert.equal(getFileCategory(""), "other");
    });
  });

  describe("classifyOrderFiles", () => {
    it("should categorize deliverables and brief files based on explicit fileType", () => {
      const files: OrderFile[] = [
        { fileName: "Hero_Character.blend", fileUrl: "https://example.com/hero.blend", fileType: "deliverable" },
        { fileName: "Storyboard_Outline.pdf", fileUrl: "https://example.com/storyboard.pdf", fileType: "brief" },
        { fileName: "Audio_Mix_v2.wav", fileUrl: "https://example.com/audio.wav", fileType: "deliverable" },
      ];

      const { deliverables, briefs } = classifyOrderFiles(files);
      assert.equal(deliverables.length, 2);
      assert.equal(briefs.length, 1);
      assert.equal(deliverables[0].fileName, "Hero_Character.blend");
      assert.equal(briefs[0].fileName, "Storyboard_Outline.pdf");
    });

    it("should use heuristic fallback when fileType is omitted", () => {
      const files: OrderFile[] = [
        { fileName: "Project_Final_Output_v1.zip", fileUrl: "https://example.com/final.zip" },
        { fileName: "Client_Moodboard_Reference.jpg", fileUrl: "https://example.com/ref.jpg" },
        { fileName: "Robot_Rig.blend", fileUrl: "https://example.com/rig.blend" },
      ];

      const { deliverables, briefs } = classifyOrderFiles(files);
      assert.equal(deliverables.length, 2); // zip and blend
      assert.equal(briefs.length, 1); // jpg
    });
  });

  describe("calculateRemainingOrderBalance", () => {
    it("should calculate unpaid balance accurately", () => {
      assert.equal(calculateRemainingOrderBalance(10000000, 5000000), 5000000);
      assert.equal(calculateRemainingOrderBalance(10000000, 7000000), 3000000);
    });

    it("should return zero when fully paid or overpaid", () => {
      assert.equal(calculateRemainingOrderBalance(10000000, 10000000), 0);
      assert.equal(calculateRemainingOrderBalance(10000000, 12000000), 0);
      assert.equal(calculateRemainingOrderBalance(0, 0), 0);
    });
  });
});
