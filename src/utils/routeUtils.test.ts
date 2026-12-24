import { describe, expect, it } from "vitest";
import {
  getRouteForView,
  getViewForPath,
  shouldRedirectToView,
} from "./routeUtils";

describe("route utilities", () => {
  it("maps application views to stable URLs", () => {
    expect(getRouteForView("courses")).toBe("/cursos");
    expect(getRouteForView("profile")).toBe("/perfil");
    expect(getRouteForView("terms")).toBe("/termos-de-uso");
    expect(getRouteForView("privacy")).toBe("/politica-de-privacidade");
    expect(getRouteForView("unknown")).toBe("/");
  });

  it("maps URLs back to application views", () => {
    expect(getViewForPath("/comunidade")).toBe("community");
    expect(getViewForPath("/certificados")).toBe("certificates");
    expect(getViewForPath("/termos-de-uso")).toBe("terms");
    expect(getViewForPath("/politica-de-privacidade")).toBe("privacy");
    expect(getViewForPath("/desconhecido")).toBeUndefined();
  });

  it("does not redirect a recognized legal route while view state catches up", () => {
    expect(shouldRedirectToView("/termos-de-uso", "")).toBe(false);
    expect(shouldRedirectToView("/politica-de-privacidade/", "")).toBe(false);
  });

  it("keeps course deep links and auth callback out of view redirects", () => {
    expect(shouldRedirectToView("/", "?course=course-1")).toBe(false);
    expect(shouldRedirectToView("/auth/callback", "")).toBe(false);
  });
});
