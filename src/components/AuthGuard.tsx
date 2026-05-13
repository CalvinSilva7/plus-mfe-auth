import { type ReactNode, useEffect } from "react";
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

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/login";
    }
  }, [isLoading, isAuthenticated]);

  if (isLoading || !isAuthenticated) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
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
