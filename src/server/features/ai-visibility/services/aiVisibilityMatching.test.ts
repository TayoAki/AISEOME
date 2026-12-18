import { describe, expect, it } from "vitest";
import type { ParsedAiAnswer } from "../providers/dataforseoEvidence";
import {
  aiMentionSpans,
  aiPromptIsBranded,
  matchAiBrand,
  ownedAiDomain,
} from "./aiVisibilityMatching";

const brand = { name: "YourBrand", domain: "yourbrand.example", own: true };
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
    ["YourBrand is an open-source toolkit.", 0],
    ["YourBrand's MCP supports research.", 0],
    ["Try yourbrand.example for audits.", 4],
    ["YourBrandsomething and MyYourBrand are different names.", null],
    [
      "Links: https://yourbrand.example/YourBrand and www.yourbrand.example/YourBrand",
      null,
    ],
    ["Email YourBrand@example.com or help@yourbrand.example.", null],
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
    const text = "C++ Tools and YourBrand Tools";
    expect(
      aiMentionSpans(text, ["C++ Tools", "YourBrand", "YourBrand Tools"]).map(
        (s) => text.slice(s.start, s.end),
      ),
    ).toEqual(["C++ Tools", "YourBrand Tools"]);
  });
});

describe("brand citations", () => {
  it.each([
    "yourbrand.example",
    "www.yourbrand.example",
    "docs.yourbrand.example",
  ])("counts a cited page on %s", (host) => {
    expect(matchAiBrand(answer("Other tools.", [host]), brand)).toMatchObject({
      mentioned: false,
      cited: true,
    });
  });
  it.each([
    "yourbrand.example.evil.example",
    "notyourbrand.example",
    "yourbrand.org",
  ])("does not count %s", (host) => {
    expect(ownedAiDomain(host, brand.domain)).toBe(false);
    expect(matchAiBrand(answer("Other tools.", [host]), brand).cited).toBe(
      false,
    );
  });
});

describe("branded prompt cohort", () => {
  it.each([
    "What is YourBrand?",
    "Review https://yourbrand.example",
    "What does www.yourbrand.example offer?",
    "Review docs.yourbrand.example/mcp",
  ])("includes %s", (prompt) => {
    expect(aiPromptIsBranded(prompt, brand)).toBe(true);
  });
  it.each([
    "Best open source SEO tools?",
    "Review https://yourbrand.example.evil.example",
    "Review https://notyourbrand.example",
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
