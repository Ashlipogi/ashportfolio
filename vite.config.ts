import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// Dev-only: runs the Vercel API handlers locally with `npm run dev`.
// On Vercel this is ignored and the real serverless function runs.
function vercelApiDev(): Plugin {
  return {
    name: "vercel-api-dev",
    configureServer(server) {
      const mountApi = (path: "/api/chat" | "/api/contact" | "/api/spotify", modulePath: string) => {
        server.middlewares.use(path, async (req, res) => {
          try {
            const chunks: Buffer[] = [];
            for await (const chunk of req) chunks.push(chunk as Buffer);
            const raw = Buffer.concat(chunks).toString();
            const apiReq = req as typeof req & { body?: unknown; query?: Record<string, string> };
            apiReq.body = raw ? JSON.parse(raw) : {};
            apiReq.query = Object.fromEntries(new URL(req.url || "/", "http://localhost").searchParams.entries());

            const vres = res as typeof res & {
              status: (code: number) => typeof res;
              json: (obj: unknown) => typeof res;
            };
            vres.status = (code: number) => {
              res.statusCode = code;
              return vres;
            };
            vres.json = (obj: unknown) => {
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(obj));
              return vres;
            };

            const mod = await server.ssrLoadModule(modulePath);
            await mod.default(apiReq, vres);
          } catch (error) {
            console.error(`Local ${path} error:`, error);
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Local API error. Check the terminal." }));
          }
        });
      };

      mountApi("/api/chat", "/api/chat.ts");
      mountApi("/api/contact", "/api/contact.ts");
      mountApi("/api/spotify", "/api/spotify.ts");
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load GEMINI_API_KEY from .env / .env.local into process.env for the handler
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));

  return {
    optimizeDeps: {
      include: ['react-dom'],
    },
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
