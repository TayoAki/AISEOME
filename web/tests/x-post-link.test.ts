import { describe, expect, it } from "vitest";
import { postIdFromLink } from "@/lib/x-post-link";

describe("postIdFromLink", () => {
  it("reads the status ID from X's copied link, with words around it", () => {
    expect(
      postIdFromLink(
        "look https://x.com/hireshelbyseo/status/2130000000000000001?s=46&t=abc",
      ),
    ).toBe("2130000000000000001");
    expect(postIdFromLink("twitter.com/i/web/status/42")).toBe("42");
  });

  it("refuses an X-looking path on another host", () => {
    expect(
      postIdFromLink("https://evil.com/x.com/hireshelbyseo/status/1"),
    ).toBeNull();
    expect(postIdFromLink("https://notx.com/hireshelbyseo/status/1")).toBeNull();
    expect(
      postIdFromLink("https://x.com.evil.com/hireshelbyseo/status/1"),
    ).toBeNull();
    expect(postIdFromLink("http://x.com/hireshelbyseo/status/1")).toBeNull();
  });
});
