import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AuthScreen from "./AuthScreen";

vi.mock("../supabase", () => ({
  authSignIn: vi.fn(),
  authSignUp: vi.fn(),
}));

describe("AuthScreen", () => {
  it("shows only email and password authentication", () => {
    render(
      <AuthScreen
        onLoginSuccess={vi.fn()}
        onRegisterSuccess={vi.fn()}
        onCancel={vi.fn()}
        initialMode="login"
      />
    );

    expect(screen.getByLabelText("E-mail")).toBeInTheDocument();
    expect(screen.getByLabelText("Palavra-passe")).toBeInTheDocument();
    expect(screen.queryByText(/google/i)).not.toBeInTheDocument();
  });
});
