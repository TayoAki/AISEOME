import page from "./prelaunch.html?raw";

// The hosted Docker image stays closed until the owner opens it. Other
// deployments and the standalone account system keep their existing defaults.
export function launchResponse(
  request: Request,
  env: Pick<Env, "AUTH_MODE" | "PUBLIC_LAUNCH" | "HOSTED_MCP_ENABLED">,
): Response | null {
  if (env.AUTH_MODE !== "hosted") return null;
  const { pathname } = new URL(request.url);
  if (pathname === "/api/health") return null;
  if (
    env.HOSTED_MCP_ENABLED !== "true" &&
    env.HOSTED_MCP_ENABLED !== undefined &&
    (pathname === "/mcp" || pathname.startsWith("/mcp/"))
  ) {
    return new Response("Agent access is unavailable.", { status: 404 });
  }
  if (env.PUBLIC_LAUNCH === undefined || env.PUBLIC_LAUNCH === "true")
    return null;
  if (
    (request.method === "GET" || request.method === "HEAD") &&
    [
      "/",
      "/sign-in",
      "/sign-up",
      "/forgot-password",
      "/pricing",
      "/docs/mcp",
    ].includes(pathname)
  ) {
    return new Response(request.method === "HEAD" ? null : page, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      },
    });
  }
  return new Response("HireShelbySEO is preparing to launch.", {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}
