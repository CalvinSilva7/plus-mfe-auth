import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../providers/AuthProvider";
import ProfilePage from "../pages/ProfilePage";

function renderProfilePage() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <ProfilePage />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("ProfilePage", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "mock-access-token");
    localStorage.setItem("refresh", "mock-refresh-token");
  });

  it("displays user profile data", async () => {
    renderProfilePage();

    await waitFor(() => {
      expect(screen.getByText("test@test.com")).toBeInTheDocument();
    });
    expect(screen.getByText("vendedor")).toBeInTheDocument();
  });

  it("allows editing email", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await waitFor(() => {
      expect(screen.getByText("test@test.com")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /editar/i }));

    const emailInput = screen.getByLabelText(/novo e-mail/i);
    await user.clear(emailInput);
    await user.type(emailInput, "new@test.com");
    await user.click(screen.getByRole("button", { name: /salvar/i }));

    await waitFor(() => {
      expect(screen.getByText(/atualizado com sucesso/i)).toBeInTheDocument();
    });
  });
});
