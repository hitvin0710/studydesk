import { defineConfig, type UserConfig } from "vite";
import react from "@vitejs/plugin-react";

const config = {
  plugins: [react()],
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  test: { environment: "jsdom", setupFiles: "./src/test/setup.ts" },
} as UserConfig & {
  test: { environment: string; setupFiles: string };
};

export default defineConfig(config);
