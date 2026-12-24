import { describe, expect, it } from "vitest";
import { getRouteForView, getViewForPath } from "./routeUtils";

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
});
