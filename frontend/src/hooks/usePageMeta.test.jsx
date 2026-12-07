import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import usePageMeta, { SITE_URL, toMetaDescription } from "./usePageMeta";

const content = (selector) => document.head.querySelector(selector)?.getAttribute("content");
const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute("href");

describe("usePageMeta", () => {
  it("uses the site title and canonical home URL when no title is given", () => {
    renderHook(() => usePageMeta({}));

    expect(document.title).toBe("Brincadeiras - Creative play activities for children");
    expect(canonical()).toBe(`${SITE_URL}/`);
  });

  it("builds the title, description and canonical URL of a page", () => {
    renderHook(() =>
      usePageMeta({ title: "Paper boats", description: "Fold and race.", path: "/activities/1" })
    );

    expect(document.title).toBe("Paper boats | Brincadeiras");
    expect(content('meta[name="description"]')).toBe("Fold and race.");
    expect(canonical()).toBe(`${SITE_URL}/activities/1`);
  });

  it("keeps the social tags in sync with the page", () => {
    renderHook(() => usePageMeta({ title: "Add an activity", path: "/new" }));

    expect(content('meta[property="og:title"]')).toBe("Add an activity | Brincadeiras");
    expect(content('meta[property="og:url"]')).toBe(`${SITE_URL}/new`);
    expect(content('meta[name="twitter:title"]')).toBe("Add an activity | Brincadeiras");
  });

  it("updates the tags when the title changes without duplicating them", () => {
    const { rerender } = renderHook(({ title }) => usePageMeta({ title }), {
      initialProps: { title: "First" },
    });

    rerender({ title: "Second" });

    expect(document.title).toBe("Second | Brincadeiras");
    expect(document.head.querySelectorAll('meta[property="og:title"]')).toHaveLength(1);
  });
});

describe("toMetaDescription", () => {
  it("collapses whitespace", () => {
    expect(toMetaDescription("  a   b\n c ")).toBe("a b c");
  });

  it("shortens long text to 155 characters with an ellipsis", () => {
    const result = toMetaDescription("word ".repeat(100));

    expect(result.length).toBeLessThanOrEqual(155);
    expect(result.endsWith("...")).toBe(true);
  });

  it("falls back to the site description for empty text", () => {
    expect(toMetaDescription("   ")).toMatch(/^Brincadeiras: simple and fun/);
  });
});
