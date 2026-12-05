import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// Dev-only: runs api/chat.ts locally so /api/chat works with `npm run dev`.
// On Vercel this is ignored and the real serverless function runs.
function vercelApiDev(): Plugin {
  return {
    name: "vercel-api-dev",
    configureServer(server) {
      server.middlewares.use("/api/chat", async (req, res) => {
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const raw = Buffer.concat(chunks).toString();
          (req as any).body = raw ? JSON.parse(raw) : {};

          const vres: any = res;
          vres.status = (code: number) => {
            res.statusCode = code;
            return vres;
          };
          vres.json = (obj: unknown) => {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(obj));
            return vres;
          };

          const mod = await server.ssrLoadModule("/api/chat.ts");
          await mod.default(req, vres);
        } catch (error) {
          console.error("Local /api/chat error:", error);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Local API error. Check the terminal." }));
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load GEMINI_API_KEY from .env / .env.local into process.env for the handler
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));

  return {
    server: {
      host: "::",
      port: 8080,
    },
    plugins: [
      react(),
      mode === "development" && componentTagger(),
      vercelApiDev(),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});