import { http, HttpResponse } from "msw";

const API = "http://localhost:3001";

const mockUser = {
  id: "user-1",
  email: "test@test.com",
  role: "vendedor" as const,
  is_active: true,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

const mockAdmin = {
  id: "admin-1",
  email: "admin@test.com",
  role: "admin" as const,
  is_active: true,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

export const handlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    if (body.email === "fail@test.com") {
      return HttpResponse.json({ error: "Credenciais inválidas" }, { status: 401 });
    }
    return HttpResponse.json({
      message: "Login realizado com sucesso",
      data: {
        user: mockUser,
        accessToken: "mock-access-token",
        refreshToken: "mock-refresh-token",
      },
    });
  }),

  http.post(`${API}/auth/register`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    if (body.email === "exists@test.com") {
      return HttpResponse.json({ error: "Email já cadastrado" }, { status: 400 });
    }
    return HttpResponse.json({
      message: "Usuário registrado com sucesso",
      data: {
        user: { ...mockUser, email: body.email },
        accessToken: "mock-access-token",
        refreshToken: "mock-refresh-token",
      },
    }, { status: 201 });
  }),

  http.get(`${API}/auth/me`, ({ request }) => {
    const auth = request.headers.get("Authorization");
    if (!auth || auth === "Bearer expired-token") {
      return HttpResponse.json({ error: "Token inválido" }, { status: 401 });
    }
    const isAdmin = auth === "Bearer admin-token";
    return HttpResponse.json({
      message: "Dados do usuário autenticado",
      data: {
        userId: isAdmin ? "admin-1" : "user-1",
        email: isAdmin ? "admin@test.com" : "test@test.com",
        role: isAdmin ? "admin" : "vendedor",
      },
    });
  }),

  http.post(`${API}/auth/logout`, ({ request }) => {
    const auth = request.headers.get("Authorization");
    if (!auth) {
      return HttpResponse.json({ error: "Token inválido" }, { status: 401 });
    }
    return HttpResponse.json({ message: "Logout realizado com sucesso" });
  }),

  http.post(`${API}/auth/refresh`, async ({ request }) => {
    const body = (await request.json()) as { refreshToken: string };
    if (body.refreshToken === "invalid-refresh") {
      return HttpResponse.json({ error: "Token inválido" }, { status: 401 });
    }
    return HttpResponse.json({
      message: "Token renovado com sucesso",
      data: { accessToken: "new-access-token" },
    });
  }),

  http.get(`${API}/api/users`, ({ request }) => {
    const auth = request.headers.get("Authorization");
    if (!auth) return HttpResponse.json({ error: "Não autorizado" }, { status: 401 });
    return HttpResponse.json({
      message: "Lista de usuários recuperada com sucesso",
      data: [mockUser, mockAdmin],
    });
  }),

  http.get(`${API}/api/users/:userId`, ({ request, params }) => {
    const auth = request.headers.get("Authorization");
    if (!auth) return HttpResponse.json({ error: "Não autorizado" }, { status: 401 });
    const userId = params.userId as string;
    const user = userId === "admin-1" ? mockAdmin : mockUser;
    return HttpResponse.json({
      message: "Dados do usuário recuperados com sucesso",
      data: user,
    });
  }),

  http.put(`${API}/api/users/:userId`, async ({ request }) => {
    const auth = request.headers.get("Authorization");
    if (!auth) return HttpResponse.json({ error: "Não autorizado" }, { status: 401 });
    const body = (await request.json()) as { email: string };
    return HttpResponse.json({
      message: "Usuário atualizado com sucesso",
      data: { ...mockUser, email: body.email },
    });
  }),

  http.delete(`${API}/api/users/:userId`, ({ request }) => {
    const auth = request.headers.get("Authorization");
    if (!auth) return HttpResponse.json({ error: "Não autorizado" }, { status: 401 });
    return HttpResponse.json({
      message: "Usuário desativado com sucesso",
      data: { id: "user-1", email: "test@test.com", is_active: false },
    });
  }),

  http.get(`${API}/api/admin/stats`, ({ request }) => {
    const auth = request.headers.get("Authorization");
    if (!auth) return HttpResponse.json({ error: "Não autorizado" }, { status: 401 });
    return HttpResponse.json({
      message: "Estatísticas recuperadas com sucesso",
      data: { activeUsers: 42, revokedTokens: 7 },
    });
  }),
];
