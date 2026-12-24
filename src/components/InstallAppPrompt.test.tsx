import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import InstallAppPrompt from "./InstallAppPrompt";

describe("InstallAppPrompt", () => {
  beforeEach(() => {
    localStorage.clear();
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn().mockReturnValue({ matches: false }),
    });

    afterEach(() => cleanup());
  });

  it("shows an install invitation when the browser offers PWA installation", () => {
    const { unmount } = render(<InstallAppPrompt />);

    const event = new Event("beforeinstallprompt", {
      cancelable: true,
    });
    fireEvent(window, event);

    expect(
      screen.getByRole("dialog", { name: /instalar aplicação cursaqi/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /instalar aplicação/i })
    ).toBeInTheDocument();

    unmount();
  });

  it("does not show the invitation after it was dismissed", () => {
    localStorage.setItem("cursaqi_install_prompt_dismissed", "dismissed");
    render(<InstallAppPrompt />);

    fireEvent(
      window,
      new Event("beforeinstallprompt", {
        cancelable: true,
      })
    );

    expect(
      screen.queryByRole("dialog", { name: /instalar aplicação cursaqi/i })
    ).not.toBeInTheDocument();
  });
});
