import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { CircularProgress, Box, Typography, Container } from "@mui/material";
import BlockIcon from "@mui/icons-material/Block";
import { useAuth } from "../contexts/AuthContext";
import type { Role } from "../types";

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles?: Role[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <Container maxWidth="sm" sx={{ textAlign: "center", mt: 10 }}>
        <BlockIcon sx={{ fontSize: 64, color: "error.main", mb: 2 }} />
        <Typography variant="h4" gutterBottom>
          Acesso Negado
        </Typography>
        <Typography color="text.secondary">
          Você não tem permissão para acessar esta página.
        </Typography>
      </Container>
    );
  }

  return <>{children}</>;
}
