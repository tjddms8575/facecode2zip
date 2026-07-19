import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: {
    // Inject secrets from Replit environment into the client bundle
    "import.meta.env.VITE_TOSS_CLIENT_KEY": JSON.stringify(process.env.VITE_TOSS_CLIENT_KEY || ""),
  },
  server: {
    host: "0.0.0.0",
    port: 5000,
    allowedHosts: true,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
        cookieDomainRewrite: "localhost",
      }
    }
  }
});
