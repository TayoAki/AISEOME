import { env } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";

// Plausible's script for this site, served first-party. Set PLAUSIBLE_SCRIPT_URL
// on the worker to your site's script from Plausible (for example
// https://plausible.io/js/pa-XXXXXXXX.js). Without it, or if Plausible can't be
// reached, this serves a stub that queues calls and sends nothing.
export const Route = createFileRoute("/js/script.js")({
  server: {
    handlers: {
      GET: async () => {
        const value: unknown = Reflect.get(env, "PLAUSIBLE_SCRIPT_URL");
        const scriptUrl = typeof value === "string" ? value.trim() : "";
        if (!scriptUrl) return buildFallbackScriptResponse();

        try {
          const upstreamResponse = await fetch(scriptUrl);

          if (!upstreamResponse.ok) {
            return buildFallbackScriptResponse();
          }

          const headers = new Headers(upstreamResponse.headers);
          headers.set("cache-control", "public, max-age=86400, immutable");

          return new Response(upstreamResponse.body, {
            status: upstreamResponse.status,
            headers,
          });
        } catch {
          return buildFallbackScriptResponse();
        }
      },
    },
  },
});

function buildFallbackScriptResponse() {
  return new Response(
    "window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)};",
    {
      status: 200,
      headers: {
        "content-type": "application/javascript; charset=utf-8",
        "cache-control": "public, max-age=300",
      },
    },
  );
}
