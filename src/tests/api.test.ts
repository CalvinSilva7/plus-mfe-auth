import { describe, it, expect, beforeEach } from "vitest";
import { api } from "../api/api";

describe("api client", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("adds Authorization header when token exists", async () => {
    localStorage.setItem("token", "mock-access-token");
    const response = await api.get("/auth/me");
    expect(response.data.data.email).toBe("test@test.com");
  });

  it("makes requests without auth header when no token", async () => {
    const response = await api.post("/auth/login", {
      email: "test@test.com",
      password: "password123",
    });
    expect(response.data.data.accessToken).toBe("mock-access-token");
  });
});
