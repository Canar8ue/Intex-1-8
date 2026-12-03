import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type NextFunction, type Request, type Response } from "express";
import compression from "compression";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { Pool } from "pg";
import { createMailStore, type MailStore } from "./db/mailStore.js";
import { createFieldStore, FieldValidationError, type FieldStore } from "./db/fieldStore.js";
import { createOpsStore, type OpsStore } from "./db/opsStore.js";
import { createPlatformStore, type PlatformStore } from "./db/platformStore.js";
import { attachSession } from "./middleware/auth.js";
import { createMailRouter } from "./routes/mailRoutes.js";
import { createAiRouter } from "./routes/aiRoutes.js";
import { createFieldRouter } from "./routes/fieldRoutes.js";
import { createOpsRouter } from "./routes/opsRoutes.js";
import { createPlatformRouter } from "./routes/platformRoutes.js";
import { AiError } from "./services/deepseekClient.js";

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

/**
 * Creates a PostgreSQL connection pool targeting private-VPC AWS RDS (or local Postgres).
 * In production, enables TLS; when PGSSLROOTCERT is provided, verifies the RDS CA bundle strictly.
 */
function createDbPool(): Pool | null {
  let pool: Pool | null = null;
  const prodSsl =
    process.env.NODE_ENV === "production"
      ? process.env.PGSSLROOTCERT && fs.existsSync(process.env.PGSSLROOTCERT)
        ? { rejectUnauthorized: true, ca: fs.readFileSync(process.env.PGSSLROOTCERT, "utf-8") }
        : { rejectUnauthorized: false }
      : undefined;
  if (process.env.DATABASE_URL) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: prodSsl,
      connectionTimeoutMillis: 4000
    });
  } else if (process.env.PGHOST && process.env.PGUSER && process.env.PGPASSWORD) {
    pool = new Pool({
      host: process.env.PGHOST,
      port: Number(process.env.PGPORT ?? 5432),
      database: process.env.PGDATABASE ?? "srca_db",
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      ssl: prodSsl,
      connectionTimeoutMillis: 4000
    });
  }
  if (pool) {
    pool.on("error", (err) => {
      console.error("[pg pool error]", err.message);
    });
  }
  return pool;
}

function buildAllowedOrigins(): string[] {
  const configured = (process.env.APP_ORIGIN || "http://localhost:5173").trim();
  const list = [configured];
  try {
    const u = new URL(configured);
    if (!u.hostname.startsWith("www.") && u.hostname !== "localhost") {
      list.push(`${u.protocol}//www.${u.host}`);
    }
  } catch {
    // Ignore non-URL origin string
  }
  return list;
}

export function createApp(
  injectedStore?: MailStore,
  injectedFieldStore?: FieldStore,
  injectedOpsStore?: OpsStore,
  injectedPlatformStore?: PlatformStore
) {
  const app = express();
  const isProduction = process.env.NODE_ENV === "production";

  app.set("trust proxy", isProduction ? 2 : 1);

  app.use(
    helmet({
      frameguard: { action: "sameorigin" },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "https://static.cloudflareinsights.com"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
          imgSrc: ["'self'", "data:", "blob:"],
          mediaSrc: ["'self'", "data:", "blob:"],
          connectSrc: ["'self'", "https://cloudflareinsights.com"],
          frameSrc: ["'self'"],
          objectSrc: ["'none'"],
          // Allow same-origin framing exclusively for the live /demo showcase while blocking external clickjacking
          frameAncestors: ["'self'"]
        }
      }
    })
  );

  // Restrict browser capabilities strictly to own-origin Field PWA needs and disable ad-cohort tracking
  app.use((_req, res, next) => {
    res.setHeader(
      "Permissions-Policy",
      "camera=(self), microphone=(self), geolocation=(self), payment=(), interest-cohort=()"
    );
    next();
  });

  const allowedOrigins = buildAllowedOrigins();
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true
    })
  );
  app.use(compression());
  app.use(cookieParser());
  app.use(attachSession);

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
  let platformStorePromise: Promise<PlatformStore> | null = injectedPlatformStore
    ? Promise.resolve(injectedPlatformStore)
    : null;

  function ensurePool(): Pool | null {
    if (!dbPool) dbPool = createDbPool();
    return dbPool;
  }

  function getStore(): Promise<MailStore> {
    if (!mailStorePromise) {
      const pool = ensurePool();
      mailStorePromise = createMailStore({ pgPool: pool }).catch(async (err) => {
        console.error("[mailStore init failed]", err instanceof Error ? err.message : err);
        if (isProduction && pool) {
          mailStorePromise = null;
          throw err;
        }
        return createMailStore({ pgPool: null });
      });
    }
    return mailStorePromise;
  }

  function getFieldStore(): Promise<FieldStore> {
    if (!fieldStorePromise) {
      const pool = ensurePool();
      fieldStorePromise = createFieldStore({ pgPool: pool }).catch(async (err) => {
        console.error("[fieldStore init failed]", err instanceof Error ? err.message : err);
        if (isProduction && pool) {
          fieldStorePromise = null;
          throw err;
        }
        return createFieldStore({ pgPool: null });
      });
    }
    return fieldStorePromise;
  }

  function getOpsStore(): Promise<OpsStore> {
    if (!opsStorePromise) {
      const pool = ensurePool();
      opsStorePromise = createOpsStore({ pgPool: pool }).catch(async (err) => {
        console.error("[opsStore init failed]", err instanceof Error ? err.message : err);
        if (isProduction && pool) {
          opsStorePromise = null;
          throw err;
        }
        return createOpsStore({ pgPool: null });
      });
    }
    return opsStorePromise;
  }

  function getPlatformStore(): Promise<PlatformStore> {
    if (!platformStorePromise) {
      const pool = ensurePool();
      platformStorePromise = createPlatformStore({ pgPool: pool }).catch(async (err) => {
        console.error("[platformStore init failed]", err instanceof Error ? err.message : err);
        if (isProduction && pool) {
          platformStorePromise = null;
          throw err;
        }
        return createPlatformStore({ pgPool: null });
      });
    }
    return platformStorePromise;
  }

  app.use(createFieldRouter(getFieldStore, getPlatformStore));
  app.use(express.json({ limit: "1mb" }));
  app.use(createOpsRouter(getOpsStore, getFieldStore, getPlatformStore));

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
  app.get("/api/db-health", async (req, res) => {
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
      const isAdmin = req.staffSession?.role === "admin";
      return res.json({
        status: "ok",
        database: row.db,
        ...(isAdmin ? { user: row.usr } : {}),
        serverTime: row.server_time
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Database query failed";
      return res.status(503).json({
        status: "error",
        error: isProduction ? "Database connectivity check failed" : message
      });
    }
  });

  app.use(createMailRouter(getStore, getPlatformStore));
  app.use(createAiRouter(getStore));
  app.use(createPlatformRouter(getPlatformStore, getFieldStore, getStore));

  // Explicit JSON 404 for unknown /api routes before static/SPA fallback
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found" });
  });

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
    app.use(
      "/.well-known",
      express.static(path.join(publicDir, ".well-known"), {
        dotfiles: "allow",
        index: false,
        maxAge: isProduction ? "1d" : 0
      })
    );
    app.use(express.static(publicDir, { index: false, maxAge: isProduction ? "1h" : 0 }));
  }

  const KNOWN_SPA_EXACT = new Set([
    "/",
    "/about",
    "/work",
    "/work/education",
    "/work/basic-human-needs",
    "/work/job-creation",
    "/impact-map",
    "/businesses",
    "/accountability",
    "/get-involved",
    "/donate",
    "/university-board",
    "/contact",
    "/privacy",
    "/accessibility",
    "/terms",
    "/demo",
    "/prototypes"
  ]);
  const KNOWN_SPA_PREFIXES = ["/admin", "/field", "/prototypes/"];

  function isKnownSpaPath(reqPath: string): boolean {
    const normalized = reqPath.length > 1 && reqPath.endsWith("/") ? reqPath.slice(0, -1) : reqPath;
    if (KNOWN_SPA_EXACT.has(normalized)) return true;
    return KNOWN_SPA_PREFIXES.some((prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`) || (prefix.endsWith("/") && normalized.startsWith(prefix)));
  }

  // Express 5 safe SPA history fallback supporting both GET and HEAD (skips /api and missing static assets).
  app.use((req, res, next) => {
    if (
      (req.method !== "GET" && req.method !== "HEAD") ||
      req.path === "/api" ||
      req.path.startsWith("/api/") ||
      req.path.startsWith("/assets/") ||
      req.path.startsWith("/images/") ||
      req.path.startsWith("/docs/") ||
      req.path.startsWith("/__demo-preview/")
    ) {
      return next();
    }
    const indexPath = path.join(publicDir, "index.html");
    if (fs.existsSync(indexPath)) {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      if (!isKnownSpaPath(req.path)) {
        return res.status(404).sendFile(indexPath);
      }
      return res.sendFile(indexPath);
    }
    return res.status(404).json({ error: "Frontend bundle not found" });
  });

  // Express 5 JSON error middleware — ensures API routes never return HTML error pages
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    if (res.headersSent) return;
    if (err instanceof FieldValidationError) {
      return res.status(400).json({ error: err.message });
    }
    if (err instanceof AiError) {
      return res.status(err.status).json({ error: err.message });
    }
    const status =
      typeof (err as { status?: unknown })?.status === "number"
        ? Number((err as { status: number }).status)
        : typeof (err as { statusCode?: unknown })?.statusCode === "number"
          ? Number((err as { statusCode: number }).statusCode)
          : 500;
    const message = err instanceof Error ? err.message : "Internal server error";
    const safeMessage =
      status === 413
        ? "Request payload too large"
        : isProduction && status >= 500
          ? "Internal server error"
          : message;
    if (req.path === "/api" || req.path.startsWith("/api/")) {
      return res.status(status).json({ error: safeMessage });
    }
    return res.status(status).send(status >= 500 ? "Internal Server Error" : safeMessage);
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
