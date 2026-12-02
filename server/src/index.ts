import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import compression from "compression";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { Pool } from "pg";
import { createMailStore, type MailStore } from "./db/mailStore.js";
import { createFieldStore, type FieldStore } from "./db/fieldStore.js";
import { createOpsStore, type OpsStore } from "./db/opsStore.js";
import { createMailRouter } from "./routes/mailRoutes.js";
import { createAiRouter } from "./routes/aiRoutes.js";
import { createFieldRouter } from "./routes/fieldRoutes.js";
import { createOpsRouter } from "./routes/opsRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local .env if present (never required in production EB where env vars come from Secrets Manager)
if (process.env.NODE_ENV !== "test") {
  for (const envCandidate of [
    path.resolve(__dirname, "../../.env"),
    path.resolve(__dirname, "../.env")
  ]) {
    if (fs.existsSync(envCandidate)) {
      try {
        process.loadEnvFile(envCandidate);
        break;
      } catch {
        // Ignore unreadable .env
      }
    }
  }
}

function createDbPool(): Pool | null {
  if (process.env.DATABASE_URL) {
    return new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
      connectionTimeoutMillis: 4000
    });
  }
  if (!process.env.PGHOST || !process.env.PGUSER || !process.env.PGPASSWORD) {
    return null;
  }
  return new Pool({
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT ?? 5432),
    database: process.env.PGDATABASE ?? "srca_db",
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: 4000
  });
}

export function createApp(
  injectedStore?: MailStore,
  injectedFieldStore?: FieldStore,
  injectedOpsStore?: OpsStore
) {
  const app = express();
  const isProduction = process.env.NODE_ENV === "production";

  app.set("trust proxy", 1);

  app.use(
    helmet({
      frameguard: { action: "sameorigin" },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
          imgSrc: ["'self'", "data:", "blob:"],
          connectSrc: ["'self'"],
          frameSrc: ["'self'"],
          objectSrc: ["'none'"],
          // Allow same-origin framing exclusively for the live /demo showcase while blocking external clickjacking
          frameAncestors: ["'self'"]
        }
      }
    })
  );

  app.use(
    cors({
      origin: process.env.APP_ORIGIN ?? "http://localhost:5173",
      credentials: true
    })
  );
  app.use(compression());
  app.use(cookieParser());
  // Mount field routes before global 1mb json parser so batch offline sync (up to 3mb) works cleanly
  let dbPool: Pool | null = null;
  let mailStorePromise: Promise<MailStore> | null = injectedStore
    ? Promise.resolve(injectedStore)
    : null;
  let fieldStorePromise: Promise<FieldStore> | null = injectedFieldStore
    ? Promise.resolve(injectedFieldStore)
    : null;
  let opsStorePromise: Promise<OpsStore> | null = injectedOpsStore
    ? Promise.resolve(injectedOpsStore)
    : null;

  function ensurePool(): Pool | null {
    if (!dbPool) dbPool = createDbPool();
    return dbPool;
  }

  function getStore(): Promise<MailStore> {
    if (!mailStorePromise) {
      const pool = ensurePool();
      mailStorePromise = createMailStore({ pgPool: pool }).catch(async () => {
        // Safe local fallback if PG is configured in env but unreachable during offline dev
        return createMailStore({ pgPool: null });
      });
    }
    return mailStorePromise;
  }

  function getFieldStore(): Promise<FieldStore> {
    if (!fieldStorePromise) {
      const pool = ensurePool();
      fieldStorePromise = createFieldStore({ pgPool: pool }).catch(async () => {
        return createFieldStore({ pgPool: null });
      });
    }
    return fieldStorePromise;
  }

  function getOpsStore(): Promise<OpsStore> {
    if (!opsStorePromise) {
      const pool = ensurePool();
      opsStorePromise = createOpsStore({ pgPool: pool }).catch(async () => {
        return createOpsStore({ pgPool: null });
      });
    }
    return opsStorePromise;
  }

  app.use(createFieldRouter(getFieldStore));
  app.use(express.json({ limit: "1mb" }));
  app.use(createOpsRouter(getOpsStore, getFieldStore));

  const publicLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false
  });
  app.use("/api/public", publicLimiter);

  /**
   * Lightweight ALB target group health check.
   */
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "srca-api",
      timestamp: new Date().toISOString()
    });
  });

  /**
   * Verifies live connectivity from Elastic Beanstalk EC2 instances to private RDS PostgreSQL.
   */
  app.get("/api/db-health", async (_req, res) => {
    const pool = ensurePool();
    if (!pool) {
      return res.status(503).json({
        status: "unavailable",
        error: "Database environment variables are not configured"
      });
    }
    try {
      const result = await pool.query(
        "SELECT current_database() AS db, current_user AS usr, NOW() AS server_time"
      );
      const row = result.rows[0];
      return res.json({
        status: "ok",
        database: row.db,
        user: row.usr,
        serverTime: row.server_time
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Database query failed";
      return res.status(503).json({
        status: "error",
        error: message
      });
    }
  });

  app.use(createMailRouter(getStore));
  app.use(createAiRouter(getStore));

  const bundledPublicDir = path.resolve(__dirname, "../public");
  const localClientDistDir = path.resolve(__dirname, "../../client/dist");
  const publicDir = fs.existsSync(bundledPublicDir) ? bundledPublicDir : localClientDistDir;

  if (fs.existsSync(publicDir)) {
    app.use(
      "/assets",
      express.static(path.join(publicDir, "assets"), {
        index: false,
        maxAge: isProduction ? "1y" : 0,
        immutable: isProduction
      })
    );
    app.use(
      "/images",
      express.static(path.join(publicDir, "images"), {
        index: false,
        maxAge: isProduction ? "7d" : 0
      })
    );
    app.use(express.static(publicDir, { index: false, maxAge: isProduction ? "1h" : 0 }));
  }

  // Express 5 safe SPA history fallback supporting both GET and HEAD.
  app.use((req, res, next) => {
    if ((req.method !== "GET" && req.method !== "HEAD") || req.path.startsWith("/api/")) {
      return next();
    }
    const indexPath = path.join(publicDir, "index.html");
    if (fs.existsSync(indexPath)) {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      return res.sendFile(indexPath);
    }
    return res.status(404).json({ error: "Frontend bundle not found" });
  });

  return app;
}

const app = createApp();
const port = Number(process.env.PORT ?? 8080);

if (process.env.NODE_ENV !== "test") {
  app.listen(port, () => {
    console.log(`SRCA server listening on port ${port}`);
  });
}

export default app;
