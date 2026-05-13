import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Snackbar,
  Alert,
  CircularProgress,
  Divider,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../api/api";
import type { User, UserResponse } from "../types";

const roleColors: Record<string, "secondary" | "info" | "success"> = {
  admin: "secondary",
  gestor: "info",
  vendedor: "success",
};

export default function ProfilePage() {
  const { user: authUser } = useAuth();
  const [fullUser, setFullUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    if (!authUser) return;
    api
      .get<UserResponse>(`/api/users/${authUser.userId}`)
      .then((res) => {
        setFullUser(res.data.data);
      })
      .catch(() => {
        setSnackbar({ open: true, message: "Erro ao carregar perfil", severity: "error" });
      })
      .finally(() => setLoading(false));
  }, [authUser]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box maxWidth={500} mx="auto" mt={4}>
      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <PersonIcon sx={{ fontSize: 48, color: "primary.main" }} />
            <Box>
              <Typography variant="h5">Meu Perfil</Typography>
              <Chip
                label={fullUser?.role ?? authUser?.role}
                color={roleColors[fullUser?.role ?? authUser?.role ?? "vendedor"]}
                size="small"
              />
            </Box>
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Typography variant="body2" color="text.secondary">
            E-mail
          </Typography>
          <Typography variant="body1" gutterBottom>
            {fullUser?.email}
          </Typography>

          {fullUser?.created_at && (
            <>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Membro desde
              </Typography>
              <Typography variant="body1">
                {new Date(fullUser.created_at).toLocaleDateString("pt-BR")}
              </Typography>
            </>
          )}
        </CardContent>
      </Card>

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
