import { createFileRoute } from "@tanstack/react-router";
import {
  buildDomainProtectedResourceMetadata,
  handlePoppyDiscoveryRequest,
  OAUTH_PROTECTED_RESOURCE_PATH,
} from "../../../../src/shared/poppy";

const MARKETING_ORIGIN = "https://hiresheblyseo.example";
const DOMAIN_PROTECTED_RESOURCE = buildDomainProtectedResourceMetadata({
  origin: MARKETING_ORIGIN,
  issuer: "https://app.hiresheblyseo.example",
});

function handleRequest(request: Request) {
  if (new URL(request.url).hostname.toLowerCase() === "www.hiresheblyseo.example") {
    return Response.redirect(
      `${MARKETING_ORIGIN}${OAUTH_PROTECTED_RESOURCE_PATH}`,
      308,
    );
  }
  return handlePoppyDiscoveryRequest(request, DOMAIN_PROTECTED_RESOURCE);
}

export const Route = createFileRoute("/.well-known/oauth-protected-resource")({
  server: {
    handlers: {
      GET: ({ request }) => handleRequest(request),
      HEAD: ({ request }) => handleRequest(request),
      OPTIONS: ({ request }) => handleRequest(request),
    },
  },
});
