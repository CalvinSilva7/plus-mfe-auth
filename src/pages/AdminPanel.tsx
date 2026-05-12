import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Box,
  Grid,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import VpnKeyOffIcon from "@mui/icons-material/VpnKeyOff";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../api/api";
import type { User, UsersResponse, StatsResponse } from "../types";

const roleColors: Record<string, "secondary" | "info" | "success"> = {
  admin: "secondary",
  gestor: "info",
  vendedor: "success",
};

export default function AdminPanel() {
  const { user: authUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<{ activeUsers: number; revokedTokens: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    Promise.all([
      api.get<UsersResponse>("/api/users"),
      api.get<StatsResponse>("/api/admin/stats"),
    ])
      .then(([usersRes, statsRes]) => {
        setUsers(usersRes.data.data);
        setStats(statsRes.data.data);
      })
      .catch(() => {
        setSnackbar({ open: true, message: "Erro ao carregar dados", severity: "error" });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDeactivate = async (userId: string) => {
    try {
      await api.delete(`/api/users/${userId}`);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: false } : u))
      );
      setSnackbar({ open: true, message: "Usuário desativado com sucesso", severity: "success" });
    } catch {
      setSnackbar({ open: true, message: "Erro ao desativar usuário", severity: "error" });
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Painel Admin
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <PeopleIcon sx={{ fontSize: 40, color: "primary.main" }} />
              <Box>
                <Typography variant="h3">{stats?.activeUsers ?? "—"}</Typography>
                <Typography color="text.secondary">Usuários Ativos</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <VpnKeyOffIcon sx={{ fontSize: 40, color: "error.main" }} />
              <Box>
                <Typography variant="h3">{stats?.revokedTokens ?? "—"}</Typography>
                <Typography color="text.secondary">Tokens Revogados</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>E-mail</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Criado em</TableCell>
              <TableCell>Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Chip label={u.role} color={roleColors[u.role]} size="small" />
                </TableCell>
                <TableCell>
                  <Chip
                    label={u.is_active ? "Ativo" : "Inativo"}
                    color={u.is_active ? "success" : "default"}
                    variant="outlined"
                    size="small"
                  />
                </TableCell>
                <TableCell>{new Date(u.created_at).toLocaleDateString("pt-BR")}</TableCell>
                <TableCell>
                  {u.is_active && u.id !== authUser?.userId && (
                    <Button
                      size="small"
                      color="error"
                      variant="outlined"
                      onClick={() => handleDeactivate(u.id)}
                    >
                      Desativar
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
