import { describe, it, expect } from "vitest";
import api, { ADMIN_KEY_STORAGE, generateActivity } from "./api";

/** Replaces the HTTP adapter so no network is used, and records the request headers. */
function fakeAdapter({ fail } = {}) {
  const seen = [];
  api.defaults.adapter = async (config) => {
    seen.push(config);
    if (fail) throw fail;
    return { data: { ok: true }, status: 200, statusText: "OK", headers: {}, config };
  };
  return seen;
}

const adminHeader = (config) => config.headers.get("X-Admin-Key");

describe("admin key interceptor", () => {
  it("sends the stored key on PUT and DELETE", async () => {
    sessionStorage.setItem(ADMIN_KEY_STORAGE, "secret");
    const seen = fakeAdapter();

    await api.put("/activities/1", {});
    await api.delete("/activities/1");

    expect(adminHeader(seen[0])).toBe("secret");
    expect(adminHeader(seen[1])).toBe("secret");
  });

  it("does not send the key on GET and POST", async () => {
    sessionStorage.setItem(ADMIN_KEY_STORAGE, "secret");
    const seen = fakeAdapter();

    await api.get("/activities");
    await api.post("/activities", {});

    expect(adminHeader(seen[0])).toBeUndefined();
    expect(adminHeader(seen[1])).toBeUndefined();
  });

  it("sends nothing when no key is stored", async () => {
    const seen = fakeAdapter();

    await api.put("/activities/1", {});

    expect(adminHeader(seen[0])).toBeUndefined();
  });
});

describe("generateActivity", () => {
  it("posts to the generate endpoint and returns the activity", async () => {
    const seen = fakeAdapter();

    const result = await generateActivity({ ageRange: "4-6" });

    expect(seen[0].url).toBe("/activities/generate");
    expect(seen[0].method).toBe("post");
    expect(JSON.parse(seen[0].data)).toEqual({ ageRange: "4-6" });
    expect(result).toEqual({ ok: true });
  });

  it("throws the message sent by the backend", async () => {
    fakeAdapter({
      fail: Object.assign(new Error("Request failed"), {
        response: { data: { message: "AI generation limit reached." } },
      }),
    });

    await expect(generateActivity({ ageRange: "4-6" })).rejects.toThrow(
      "AI generation limit reached."
    );
  });

  it("uses a fallback message when the backend sends none", async () => {
    fakeAdapter({ fail: new Error("Network Error") });

    await expect(generateActivity({ ageRange: "4-6" })).rejects.toThrow(
      "Failed to generate activity with AI: Network Error"
    );
  });
});
