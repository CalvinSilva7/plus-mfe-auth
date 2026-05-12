export type Role = "admin" | "gestor" | "vendedor";

export interface User {
  id: string;
  email: string;
  role: Role;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  userId: string;
  email: string;
  role: Role;
}

export interface LoginResponse {
  message: string;
  data: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
}

export interface RegisterResponse {
  message: string;
  data: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
}

export interface MeResponse {
  message: string;
  data: AuthUser;
}

export interface RefreshResponse {
  message: string;
  data: {
    accessToken: string;
  };
}

export interface UsersResponse {
  message: string;
  data: User[];
}

export interface UserResponse {
  message: string;
  data: User;
}

export interface StatsResponse {
  message: string;
  data: {
    activeUsers: number;
    revokedTokens: number;
  };
}

export interface ApiError {
  error: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}
