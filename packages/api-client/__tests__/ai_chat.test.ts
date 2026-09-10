import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { ApiClient } from "../client";

describe("ApiClient AI Customer Service Methods", () => {
  const originalFetch = globalThis.fetch;
  let client: ApiClient;

  beforeEach(() => {
    client = new ApiClient({ baseUrl: "https://api.test.braveworkstudio.com" });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("should send chat message and receive AI reply with service recommendations", async () => {
    const mockResponse = {
      sessionId: "session-mobile-1",
      reply: "We offer professional 3D animation services for content creators and games.",
      recommendations: [
        {
          id: "3d-animation",
          title: "3D Modeling & Animation",
          category: "Creative Services",
          description: "High-fidelity 3D modeling and animation.",
          actionUrl: "/services",
          actionLabel: "Explore 3D Services",
        },
      ],
      isEscalated: false,
      businessGapDetected: false,
    };

    globalThis.fetch = (async (url: string, options: any) => {
      assert.match(url, /\/api\/chat$/);
      assert.equal(options.method, "POST");
      const body = JSON.parse(options.body);
      assert.equal(body.message, "Can you create 3D animations for my brand?");
      return {
        ok: true,
        headers: new Headers(),
        json: async () => mockResponse,
      } as any;
    }) as any;

    const res = await client.sendChatMessage({
      message: "Can you create 3D animations for my brand?",
    });

    assert.equal(res.sessionId, "session-mobile-1");
    assert.equal(res.isEscalated, false);
    assert.equal(res.recommendations.length, 1);
    assert.equal(res.recommendations[0].id, "3d-animation");
  });

  it("should handle escalated response when query is outside AI knowledge", async () => {
    const mockResponse = {
      sessionId: "session-mobile-2",
      reply: "Your question has been escalated to our administrative team.",
      recommendations: [],
      isEscalated: true,
    };

    globalThis.fetch = (async (url: string, options: any) => {
      assert.match(url, /\/api\/chat$/);
      return {
        ok: true,
        headers: new Headers(),
        json: async () => mockResponse,
      } as any;
    }) as any;

    const res = await client.sendChatMessage({
      sessionId: "session-mobile-2",
      message: "What is the custom enterprise rate for 2028?",
      userEmail: "client@example.com",
    });

    assert.equal(res.isEscalated, true);
    assert.equal(res.recommendations.length, 0);
  });

  it("should fetch historical messages for an existing sessionId", async () => {
    const mockHistory = {
      messages: [
        {
          id: "1",
          sender: "user" as const,
          content: "Hello",
        },
        {
          id: "2",
          sender: "assistant" as const,
          content: "Welcome to Bravework Studio! How can I assist you today?",
        },
      ],
    };

    globalThis.fetch = (async (url: string) => {
      assert.match(url, /\/api\/chat\/history\?sessionId=session-abc-456/);
      return {
        ok: true,
        headers: new Headers(),
        json: async () => mockHistory,
      } as any;
    }) as any;

    const res = await client.getChatHistory("session-abc-456");
    assert.equal(res.messages.length, 2);
    assert.equal(res.messages[0].sender, "user");
    assert.equal(res.messages[1].sender, "assistant");
  });

  it("should throw error when server returns non-ok response", async () => {
    globalThis.fetch = (async () => {
      return {
        ok: false,
        status: 500,
        headers: new Headers(),
        json: async () => ({ error: "AI service unavailable" }),
      } as any;
    }) as any;

    await assert.rejects(
      async () => {
        await client.sendChatMessage({ message: "Hello" });
      },
      (err: Error) => {
        assert.match(err.message, /AI service unavailable/);
        return true;
      }
    );
  });
});
