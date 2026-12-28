import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

// Lists every built browser file, so the service worker can save all of them for offline use.
const assetList = () => ({
  name: "asset-list",
  applyToEnvironment: (environment: { name: string }) => environment.name === "client",
  generateBundle(this: { emitFile: (file: { type: "asset"; fileName: string; source: string }) => void }, _: unknown, bundle: Record<string, unknown>) {
    const files = Object.keys(bundle).filter((f) => f.startsWith("assets/") && !f.endsWith(".map"));
    this.emitFile({ type: "asset", fileName: "asset-list.json", source: JSON.stringify(files.map((f) => `/${f}`)) });
  },
});

export default defineConfig(({ command, mode }) => {
  if (command === "serve") {
    // Make server-only variables from .env (e.g. GOOGLE_CLIENT_SECRET) available to server functions
    // in dev. They are not inlined into the browser bundle; only VITE_* variables are.
    for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ""))) {
      process.env[key] ??= value;
    }
  }

  return {
    plugins: [
      tsConfigPaths({ projects: ["./tsconfig.json"] }),
      tailwindcss(),
      // src/server.ts is our SSR error wrapper.
      tanstackStart({ server: { entry: "server" } }),
      ...(command === "build" ? [nitro()] : []),
      viteReact(),
      assetList(),
    ],
  };
});
