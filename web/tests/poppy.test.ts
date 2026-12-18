import { describe, expect, it } from "vitest";
import { Route as PoppyRoute } from "../src/routes/[.well-known]/poppy[.]json";
import { Route as ProtectedResourceRoute } from "../src/routes/[.well-known]/oauth-protected-resource";

type RouteHandlers = {
  GET: (args: { request: Request }) => Response | Promise<Response>;
  HEAD: (args: { request: Request }) => Response | Promise<Response>;
};

function getHandlers(route: { options: { server?: { handlers?: unknown } } }) {
  const handlers = route.options.server?.handlers as RouteHandlers | undefined;
  if (!handlers) throw new Error("Missing route server handlers");
  return handlers;
}

describe("aiseome.com Poppy discovery endpoints", () => {
  it("serves poppy.json for aiseome.com and redirects www.aiseome.com", async () => {
    const handlers = getHandlers(PoppyRoute);

    const response = await handlers.GET({
      request: new Request("https://aiseome.com/.well-known/poppy.json", {
        headers: { Accept: "application/json" },
      }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/json");
    expect(response.headers.get("cache-control")).toBe("public, max-age=3600");
    expect(await response.json()).toMatchObject({
      protocol_version: "1.0",
      organization: {
        name: "AISEOME",
        domain: "aiseome.com",
        logo_uri: "https://aiseome.com/android-chrome-512x512.png",
      },
      apis: [{ type: "mcp", url: "https://app.aiseome.com/mcp" }],
    });

    const headResponse = await handlers.HEAD({
      request: new Request("https://aiseome.com/.well-known/poppy.json", {
        method: "HEAD",
      }),
    });
    expect(headResponse.status).toBe(200);
    expect(await headResponse.text()).toBe("");

    const wwwResponse = await handlers.GET({
      request: new Request("https://www.aiseome.com/.well-known/poppy.json"),
    });
    expect(wwwResponse.status).toBe(308);
    expect(wwwResponse.headers.get("location")).toBe(
      "https://aiseome.com/.well-known/poppy.json",
    );
  });

  it("serves RFC 9728 protected resource metadata pointing at app.aiseome.com", async () => {
    const handlers = getHandlers(ProtectedResourceRoute);

    const response = await handlers.GET({
      request: new Request(
        "https://aiseome.com/.well-known/oauth-protected-resource",
      ),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      resource: "https://aiseome.com",
      authorization_servers: ["https://app.aiseome.com"],
      scopes_supported: ["offline_access", "mcp"],
    });

    const wwwResponse = await handlers.GET({
      request: new Request(
        "https://www.aiseome.com/.well-known/oauth-protected-resource",
      ),
    });
    expect(wwwResponse.status).toBe(308);
    expect(wwwResponse.headers.get("location")).toBe(
      "https://aiseome.com/.well-known/oauth-protected-resource",
    );
  });
});
