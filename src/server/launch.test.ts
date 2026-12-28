import { expect, it } from "vitest";
import { launchResponse } from "./launch";

const closed = {
  AUTH_MODE: "hosted",
  PUBLIC_LAUNCH: "false",
  HOSTED_MCP_ENABLED: "false",
} as const;
const get = (path: string) =>
  new Request("https://app.seo.hireshelby.com" + path);

it("keeps health checks running during prelaunch", () => {
  expect(launchResponse(get("/api/health"), closed)).toBeNull();
});
it("does not serve a registration form before launch", async () => {
  const response = launchResponse(get("/sign-up?plan=base"), closed);
  expect(await response?.text()).toContain("Registration hasn’t opened yet");
});
it("rejects account creation even when a client skips the form", () => {
  const request = new Request(get("/api/auth/sign-up/email"), {
    method: "POST",
  });
  expect(launchResponse(request, closed)?.status).toBe(503);
});
it("can open the app without opening agent access", () => {
  const live = { ...closed, PUBLIC_LAUNCH: "true" };
  expect(launchResponse(get("/sign-in"), live)).toBeNull();
  expect(launchResponse(get("/mcp"), live)?.status).toBe(404);
});
it("leaves standalone accounts alone", () => {
  expect(
    launchResponse(get("/sign-up"), { ...closed, AUTH_MODE: "password" }),
  ).toBeNull();
});
