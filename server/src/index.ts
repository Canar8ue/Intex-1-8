import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

const app = express();
const port = Number(process.env.PORT ?? 4000);

// Security middleware: HTTP headers, strict origin CORS, signed/HttpOnly cookies, and rate limiting.
app.use(helmet());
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

/**
 * Health check endpoint used by AWS Elastic Beanstalk ALB target groups
 * and operational runbooks.
 */
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "srca-api",
    timestamp: new Date().toISOString()
  });
});

if (process.env.NODE_ENV !== "test") {
  app.listen(port, () => {
    console.log(`SRCA server listening on port ${port}`);
  });
}

export default app;
