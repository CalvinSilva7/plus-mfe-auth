import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../providers/AuthProvider";
import { AuthGuard } from "../components/AuthGuard";

function renderWithRouter(ui: React.ReactElement, initialRoute = "/protected") {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/protected" element={ui} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("AuthGuard", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("redirects to /login when not authenticated", async () => {
    renderWithRouter(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>
    );

    await waitFor(() => {
      expect(screen.getByText("Login Page")).toBeInTheDocument();
    });
    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
  });

  it("renders children when authenticated", async () => {
    localStorage.setItem("token", "mock-access-token");
    localStorage.setItem("refresh", "mock-refresh-token");

    renderWithRouter(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>
    );

    await waitFor(() => {
      expect(screen.getByText("Protected Content")).toBeInTheDocument();
    });
  });

  it("shows access denied when role is not allowed", async () => {
    localStorage.setItem("token", "mock-access-token");
    localStorage.setItem("refresh", "mock-refresh-token");

    renderWithRouter(
      <AuthGuard allowedRoles={["admin"]}>
        <div>Admin Content</div>
      </AuthGuard>
    );

    await waitFor(() => {
      expect(screen.getByText("Acesso Negado")).toBeInTheDocument();
    });
    expect(screen.queryByText("Admin Content")).not.toBeInTheDocument();
  });

  it("renders children when user has allowed role", async () => {
    localStorage.setItem("token", "admin-token");
    localStorage.setItem("refresh", "mock-refresh-token");

    renderWithRouter(
      <AuthGuard allowedRoles={["admin"]}>
        <div>Admin Content</div>
      </AuthGuard>
    );

    await waitFor(() => {
      expect(screen.getByText("Admin Content")).toBeInTheDocument();
    });
  });
});
