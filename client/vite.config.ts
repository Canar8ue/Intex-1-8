import fs from "node:fs";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Dev/preview-only middleware serving private local rehearsal audio generated
 * outside the deliverable repository (never bundled into client/dist or GitHub).
 */
function localDemoPreviewPlugin(): Plugin {
  const previewDir = path.resolve(__dirname, "../../demo-preview-audio");

  const handler = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const rawUrl = req.url ?? "";
    const prefix = "/__demo-preview/";
    if (!rawUrl.startsWith(prefix)) {
      next();
      return;
    }

    const fileName = decodeURIComponent(rawUrl.slice(prefix.length).split("?")[0]);
    if (!/^[a-zA-Z0-9._-]+$/.test(fileName)) {
      res.statusCode = 400;
      res.end("Invalid preview asset name");
      return;
    }

    const fullPath = path.join(previewDir, fileName);
    if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
      res.statusCode = 404;
      res.end("Preview asset not found");
      return;
    }

    const ext = path.extname(fileName).toLowerCase();
    const contentType =
      ext === ".json"
        ? "application/json; charset=utf-8"
        : ext === ".mp3"
          ? "audio/mpeg"
          : "application/octet-stream";

    const stat = fs.statSync(fullPath);
    const range = req.headers.range;

    if (range && ext === ".mp3") {
      const match = /bytes=(\d+)-(\d*)/.exec(range);
      if (match) {
        const start = Number.parseInt(match[1], 10);
        const end = match[2] ? Math.min(stat.size - 1, Number.parseInt(match[2], 10)) : stat.size - 1;
        if (start <= end && start < stat.size) {
          res.statusCode = 206;
          res.setHeader("Content-Range", `bytes ${start}-${end}/${stat.size}`);
          res.setHeader("Accept-Ranges", "bytes");
          res.setHeader("Content-Length", String(end - start + 1));
          res.setHeader("Content-Type", contentType);
          res.setHeader("Cache-Control", "no-store");
          fs.createReadStream(fullPath, { start, end }).pipe(res);
          return;
        }
      }
    }

    res.statusCode = 200;
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", String(stat.size));
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", "no-store");
    fs.createReadStream(fullPath).pipe(res);
  };

  return {
    name: "srca-local-demo-preview",
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    }
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localDemoPreviewPlugin()],
  server: {
    proxy: {
      "/api": "http://localhost:8080"
    }
  },
  build: {
    target: "es2020",
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"]
        }
      }
    }
  }
});
