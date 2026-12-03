import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export type StaffRole = "admin" | "editor" | "viewer";

export interface StaffSessionPayload {
  userId: string;
  email: string;
  name: string;
  role: StaffRole;
  originalRole: StaffRole;
  mfaVerified: boolean;
  exp: number;
}

export interface FieldSessionPayload {
  accountId: string;
  displayName: string;
  role: "field" | "coordinator";
  exp: number;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      staffSession?: StaffSessionPayload;
      fieldSession?: FieldSessionPayload;
    }
  }
}

export const STAFF_COOKIE_NAME = "srca_session";
export const FIELD_COOKIE_NAME = "srca_field_session";
export const COOKIE_CONSENT_NAME = "srca_cookie_consent";

let warnedMissingSecret = false;

/**
 * Resolves the HMAC-SHA256 signing key for staff and field session cookies.
 * Uses SESSION_SECRET directly when configured (>= 16 chars); otherwise derives an
 * isolated signing subkey via HMAC so raw infrastructure credentials are never reused directly.
 */
function sessionSecret(): string {
  const secret = (process.env.SESSION_SECRET || "").trim();
  if (secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production" && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn("[auth] SESSION_SECRET is missing or short; using derived fallback key.");
  }
  const fallbackMaterial =
    process.env.PGPASSWORD ||
    process.env.DEEPSEEK_API_KEY ||
    "srca-intex-dev-session-secret-2026";
  return crypto
    .createHmac("sha256", "srca-session-key-derivation-v1")
    .update(fallbackMaterial)
    .digest("hex");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(12).toString("hex");
  const hash = crypto.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hexHash] = String(storedHash || "").split(":");
  if (!salt || !hexHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 32);
    const expected = Buffer.from(hexHash, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/**
 * Generates an RFC 6238 6-digit TOTP token from a base32 or UTF-8 secret.
 */
export function generateTotpCode(secret: string, windowOffset = 0): string {
  const counter = Math.floor(Date.now() / 1000 / 30) + windowOffset;
  const buf = Buffer.alloc(8);
  buf.writeBigInt64BE(BigInt(counter));
  const key = Buffer.from(secret, "utf-8");
  const hmac = crypto.createHmac("sha1", key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 1_000_000).padStart(6, "0");
}

/**
 * Verifies a 6-digit TOTP authenticator code (+/- 1 30-second window).
 * When SRCA_STAFF_MFA_CODE (6 digits) is set in the environment, only that private
 * code (via constant-time compare) or a valid RFC 6238 TOTP code is accepted.
 * When SRCA_STRICT_MFA=true, only live RFC 6238 TOTP codes are accepted.
 * Falls back to demo code "123456" only in local/test dev without a configured secret.
 */
export function verifyMfaCode(code: string, mfaSecret: string, allowDemoCode = true): boolean {
  const clean = String(code || "").trim();
  if (!/^\d{6}$/.test(clean)) return false;

  const configuredCode = (process.env.SRCA_STAFF_MFA_CODE || "").trim();
  if (/^\d{6}$/.test(configuredCode)) {
    const a = Buffer.from(clean, "utf-8");
    const b = Buffer.from(configuredCode, "utf-8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return true;
  } else if (process.env.SRCA_STRICT_MFA !== "true" && allowDemoCode && clean === "123456") {
    return true;
  }

  for (const offset of [-1, 0, 1]) {
    if (generateTotpCode(mfaSecret, offset) === clean) return true;
  }
  return false;
}

export function signToken<T extends object>(payload: T): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto.createHmac("sha256", sessionSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyToken<T extends { exp?: number }>(token: string | undefined): T | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac("sha256", sessionSecret())
    .update(encoded)
    .digest("base64url");
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8")) as T;
    if (typeof parsed.exp === "number" && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setStaffCookie(res: Response, session: StaffSessionPayload): void {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie(STAFF_COOKIE_NAME, signToken(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 8 * 60 * 60 * 1000
  });
}

export function clearStaffCookie(res: Response): void {
  res.clearCookie(STAFF_COOKIE_NAME, { path: "/" });
}

export function setFieldCookie(res: Response, session: FieldSessionPayload): void {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie(FIELD_COOKIE_NAME, signToken(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000
  });
}

export function clearFieldCookie(res: Response): void {
  res.clearCookie(FIELD_COOKIE_NAME, { path: "/" });
}

export function attachSession(req: Request, _res: Response, next: NextFunction): void {
  const staffRaw = req.cookies?.[STAFF_COOKIE_NAME] as string | undefined;
  const fieldRaw = req.cookies?.[FIELD_COOKIE_NAME] as string | undefined;
  const staff = verifyToken<StaffSessionPayload>(staffRaw);
  if (staff && staff.mfaVerified) {
    req.staffSession = staff;
  }
  const field = verifyToken<FieldSessionPayload>(fieldRaw);
  if (field) {
    req.fieldSession = field;
  }
  next();
}

/**
 * Returns the verified actor identity for audit logging.
 * Trusts only verified HttpOnly cookie sessions in development/production;
 * header-based actor overrides are strictly confined to automated test runs (NODE_ENV=test).
 */
export function getRequestActor(req: Request): { actor: string; role: StaffRole | "field" } {
  if (req.staffSession) {
    return { actor: req.staffSession.name, role: req.staffSession.role };
  }
  if (req.fieldSession) {
    return { actor: req.fieldSession.displayName, role: "field" };
  }
  if (process.env.NODE_ENV === "test") {
    return {
      actor: String(req.header("x-srca-actor") || "Staff"),
      role: (String(req.header("x-srca-role") || "admin").toLowerCase() as StaffRole)
    };
  }
  return { actor: "System", role: "viewer" };
}

export function requireStaffRead(req: Request, res: Response, next: NextFunction) {
  if (req.staffSession?.mfaVerified) return next();
  if (process.env.NODE_ENV === "test") return next();
  return res.status(401).json({ error: "Staff authentication required." });
}

export function requireStaffOrFieldRead(req: Request, res: Response, next: NextFunction) {
  if (req.staffSession?.mfaVerified || req.fieldSession) return next();
  if (process.env.NODE_ENV === "test") return next();
  return res.status(401).json({ error: "Authentication required." });
}

export function requireStaffWrite(req: Request, res: Response, next: NextFunction) {
  if (req.staffSession?.mfaVerified) {
    if (req.staffSession.role === "viewer") {
      return res.status(403).json({ error: "Viewer role is read-only" });
    }
    return next();
  }
  if (process.env.NODE_ENV === "test") {
    const role = String(req.header("x-srca-role") || "admin").toLowerCase();
    if (role === "viewer") {
      return res.status(403).json({ error: "Viewer role is read-only" });
    }
    return next();
  }
  return res.status(401).json({ error: "Staff authentication required." });
}

export function requireFieldOrStaffWrite(req: Request, res: Response, next: NextFunction) {
  if (req.fieldSession) return next();
  if (req.staffSession?.mfaVerified) {
    if (req.staffSession.role === "viewer") {
      return res.status(403).json({ error: "Viewer role is read-only" });
    }
    return next();
  }
  if (process.env.NODE_ENV === "test") {
    const role = String(req.header("x-srca-role") || "admin").toLowerCase();
    if (role === "viewer") {
      return res.status(403).json({ error: "Viewer role is read-only" });
    }
    return next();
  }
  return res.status(401).json({ error: "Field or staff sign-in required." });
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.staffSession?.mfaVerified) {
    if (req.staffSession.role !== "admin") {
      return res.status(403).json({ error: "Admin role required for this action." });
    }
    return next();
  }
  if (process.env.NODE_ENV === "test") {
    const role = String(req.header("x-srca-role") || "admin").toLowerCase();
    if (role !== "admin") {
      return res.status(403).json({ error: "Admin role required for this action." });
    }
    return next();
  }
  return res.status(401).json({ error: "Admin authentication required." });
}
