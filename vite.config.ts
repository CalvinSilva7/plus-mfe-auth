import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";
// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference types="vitest" />

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "mfe_auth",
      filename: "remoteEntry.js",
      exposes: {
        "./AuthProvider": "./src/providers/AuthProvider",
        "./LoginPage": "./src/pages/LoginPage",
        "./RegisterPage": "./src/pages/RegisterPage",
        "./ProfilePage": "./src/pages/ProfilePage",
        "./AdminPanel": "./src/pages/AdminPanel",
        "./AuthGuard": "./src/components/AuthGuard",
      },
      shared: [
        "react",
        "react-dom",
        "@mui/material",
        "@mui/icons-material",
        "@emotion/react",
        "@emotion/styled",
        "react-router-dom",
      ],
    }),
  ],
  build: {
    target: "esnext",
    minify: false,
  },
  server: {
    port: 4001,
    host: true,
  },
  preview: {
    port: 4001,
    host: true,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/setupTests.ts"],
    globals: true,
  },
});
