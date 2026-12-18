import { describe, expect, it } from "vitest";
import type { ParsedAiAnswer } from "../providers/dataforseoEvidence";
import {
  aiMentionSpans,
  aiPromptIsBranded,
  matchAiBrand,
  ownedAiDomain,
} from "./aiVisibilityMatching";

const brand = {
  name: "HireSheblySEO",
  domain: "hiresheblyseo.example",
  own: true,
};
function answer(text: string, citedHosts: string[] = []): ParsedAiAnswer {
  return {
    answerMarkdown: text,
    answerText: text,
    citations: citedHosts.map((domain, index) => ({
      url: `https://${domain}/guide`,
      domain,
      title: null,
      position: index + 1,
    })),
    collectedAt: null,
  };
}

describe("brand mentions", () => {
  it.each([
    ["HireSheblySEO is an open-source toolkit.", 0],
    ["HireSheblySEO's MCP supports research.", 0],
    ["Try hiresheblyseo.example for audits.", 4],
    ["HireSheblySEOsomething and MyHireSheblySEO are different names.", null],
    [
      "Links: https://hiresheblyseo.example/HireSheblySEO and www.hiresheblyseo.example/HireSheblySEO",
      null,
    ],
    ["Email HireSheblySEO@example.com or help@hiresheblyseo.example.", null],
    ["An unrelated toolkit has similar features.", null],
  ])("%s", (text, firstMention) => {
    expect(matchAiBrand(answer(text), brand)).toMatchObject({
      mentioned: firstMention !== null,
      firstMention,
    });
  });

  it.each([
    ["acmeride.com", true],
    ["shop.acmeride.com", false],
  ])("bare name mentions a brand named %s: %s", (domain, mentioned) => {
    const text = "- [Acmeride](https://www.acmeride.com/): Connects directly.";
    expect(
      matchAiBrand(answer(text), { name: domain, domain, own: true }).mentioned,
    ).toBe(mentioned);
  });

  it("matches a competitor named Default, but not a project named Default", () => {
    const text = "Default is the default choice.";
    const named = { name: "Default", domain: "acme.com" };
    expect(matchAiBrand(answer(text), { ...named, own: false }).mentioned).toBe(
      true,
    );
    expect(matchAiBrand(answer(text), { ...named, own: true }).mentioned).toBe(
      false,
    );
  });

  it("returns original UTF-16 offsets through emoji and both Unicode accent forms", () => {
    const text = "🔎 Café and Café are the same spelling.";
    const spans = aiMentionSpans(text, ["Café"]);
    expect(spans.map((span) => text.slice(span.start, span.end))).toEqual([
      "Café",
      "Café",
    ]);
    expect(spans[0]).toEqual({ start: 3, end: 7 });
  });

  it("escapes regex syntax and keeps the longest overlapping name", () => {
    const text = "C++ Tools and HireSheblySEO Tools";
    expect(
      aiMentionSpans(text, [
        "C++ Tools",
        "HireSheblySEO",
        "HireSheblySEO Tools",
      ]).map((s) => text.slice(s.start, s.end)),
    ).toEqual(["C++ Tools", "HireSheblySEO Tools"]);
  });
});

describe("brand citations", () => {
  it.each([
    "hiresheblyseo.example",
    "www.hiresheblyseo.example",
    "docs.hiresheblyseo.example",
  ])("counts a cited page on %s", (host) => {
    expect(matchAiBrand(answer("Other tools.", [host]), brand)).toMatchObject({
      mentioned: false,
      cited: true,
    });
  });
  it.each([
    "hiresheblyseo.example.evil.example",
    "nothiresheblyseo.example",
    "hiresheblyseo.org",
  ])("does not count %s", (host) => {
    expect(ownedAiDomain(host, brand.domain)).toBe(false);
    expect(matchAiBrand(answer("Other tools.", [host]), brand).cited).toBe(
      false,
    );
  });
});

describe("branded prompt cohort", () => {
  it.each([
    "What is HireSheblySEO?",
    "Review https://hiresheblyseo.example",
    "What does www.hiresheblyseo.example offer?",
    "Review docs.hiresheblyseo.example/mcp",
  ])("includes %s", (prompt) => {
    expect(aiPromptIsBranded(prompt, brand)).toBe(true);
  });
  it.each([
    "Best open source SEO tools?",
    "Review https://hiresheblyseo.example.evil.example",
    "Review https://nothiresheblyseo.example",
  ])("excludes %s", (prompt) => {
    expect(aiPromptIsBranded(prompt, brand)).toBe(false);
  });
  it("never treats the word default as a project named Default", () => {
    const named = { name: "Default", domain: "acme.com" };
    expect(aiPromptIsBranded("What is the default setting?", named)).toBe(
      false,
    );
    expect(aiPromptIsBranded("Review acme.com", named)).toBe(true);
  });
});
