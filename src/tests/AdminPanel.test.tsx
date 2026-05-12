import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../providers/AuthProvider";
import AdminPanel from "../pages/AdminPanel";

function renderAdminPanel() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <AdminPanel />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("AdminPanel", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "admin-token");
    localStorage.setItem("refresh", "mock-refresh-token");
  });

  it("displays admin stats", async () => {
    renderAdminPanel();

    await waitFor(() => {
      expect(screen.getByText("42")).toBeInTheDocument();
      expect(screen.getByText("7")).toBeInTheDocument();
    });
  });

  it("displays users table", async () => {
    renderAdminPanel();

    await waitFor(() => {
      expect(screen.getByText("test@test.com")).toBeInTheDocument();
      expect(screen.getByText("admin@test.com")).toBeInTheDocument();
    });
  });

  it("shows deactivate button for non-admin users", async () => {
    renderAdminPanel();

    await waitFor(() => {
      expect(screen.getByText("test@test.com")).toBeInTheDocument();
    });

    const deactivateButtons = screen.getAllByRole("button", { name: /desativar/i });
    expect(deactivateButtons.length).toBeGreaterThan(0);
  });

  it("deactivates a user on button click", async () => {
    const user = userEvent.setup();
    renderAdminPanel();

    await waitFor(() => {
      expect(screen.getByText("test@test.com")).toBeInTheDocument();
    });

    const deactivateButton = screen.getAllByRole("button", { name: /desativar/i })[0];
    await user.click(deactivateButton);

    await waitFor(() => {
      expect(screen.getByText(/desativado com sucesso/i)).toBeInTheDocument();
    });
  });
});
