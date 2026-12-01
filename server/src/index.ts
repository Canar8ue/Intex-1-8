import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { Pool } from "pg";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT ?? 8080);
const isProduction = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);

// Security headers with explicit CSP allowing Google Fonts and inline Tailwind/React styles.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"]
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
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false
});

app.use("/api/public", publicLimiter);

function createDbPool(): Pool | null {
  if (process.env.DATABASE_URL) {
    return new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: isProduction ? { rejectUnauthorized: false } : undefined,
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
    ssl: isProduction ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: 4000
  });
}

let dbPool: Pool | null = null;

/**
 * Lightweight ALB target group health check (no database roundtrip).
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
  if (!dbPool) {
    dbPool = createDbPool();
  }
  if (!dbPool) {
    return res.status(503).json({
      status: "unavailable",
      error: "Database environment variables are not configured"
    });
  }
  try {
    const result = await dbPool.query(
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

const bundledPublicDir = path.resolve(__dirname, "../public");
const localClientDistDir = path.resolve(__dirname, "../../client/dist");
const publicDir = fs.existsSync(bundledPublicDir) ? bundledPublicDir : localClientDistDir;

if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir, { index: false, maxAge: isProduction ? "1h" : 0 }));
}

// Express 5 safe SPA history fallback (avoids unsupported "*" path syntax).
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api/")) {
    return next();
  }
  const indexPath = path.join(publicDir, "index.html");
  if (fs.existsSync(indexPath)) {
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    return res.sendFile(indexPath);
  }
  return res.status(404).json({ error: "Frontend bundle not found" });
});

if (process.env.NODE_ENV !== "test") {
  app.listen(port, () => {
    console.log(`SRCA server listening on port ${port}`);
  });
}

export default app;
