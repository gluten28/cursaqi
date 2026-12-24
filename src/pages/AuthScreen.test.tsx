import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AuthScreen from "./AuthScreen";

const { authSignInWithGoogle } = vi.hoisted(() => ({
  authSignInWithGoogle: vi.fn(),
}));

vi.mock("../supabase", () => ({
  authSignIn: vi.fn(),
  authSignUp: vi.fn(),
  authSignInWithGoogle,
}));

describe("AuthScreen", () => {
  beforeEach(() => {
    authSignInWithGoogle.mockReset();
  });

  it("starts Google OAuth from the login screen", async () => {
    render(
      <AuthScreen
        onLoginSuccess={vi.fn()}
        onRegisterSuccess={vi.fn()}
        onCancel={vi.fn()}
        initialMode="login"
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /entrar com google/i }));
    await vi.waitFor(() => expect(authSignInWithGoogle).toHaveBeenCalledOnce());
  });
});
