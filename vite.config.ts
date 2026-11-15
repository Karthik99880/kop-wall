import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { forwardFd } from "./server/fd.js";
import { fetchNews } from "./server/news.js";
import { fetchNewsApi, mergeNews } from "./server/newsapi.js";

const devApi = (key: string | undefined, newsKey: string | undefined): Plugin => ({
  name: "dev-api",
  configureServer(server) {
    server.middlewares.use("/api", async (req, res, next) => {
      const u = new URL(req.url ?? "/", "http://localhost");
      const send = (status: number, body: string, cache: string) => {
        res.statusCode = status;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", cache);
        res.end(body);
      };
      if (u.pathname === "/news") {
        try {
          const bbc = await fetchNews();
          const extra = newsKey ? await fetchNewsApi(newsKey).catch(() => []) : [];
          send(200, JSON.stringify(mergeNews(bbc, extra)), "no-store");
        } catch { send(502, '{"error":"upstream unavailable"}', "no-store"); }
      } else if (u.pathname.startsWith("/fd/")) {
        const r = await forwardFd(u.pathname.slice(4).replace(/\/$/, ""), u.searchParams, key);
        send(r.status, r.body, "no-store");
      } else next();
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), tailwindcss(), devApi(env.FOOTBALL_DATA_KEY, env.NEWS_API_KEY)],
    resolve: {
      alias: { "@": path.resolve(__dirname, "src") },
      dedupe: ["react", "react-dom"],
    },
    server: { port: 5173, host: true },
  };
});
