import { env } from "../config/env.js";

export function isTrustedOrigin(origin) {
  if (!origin) return true;

  try {
    const requestOrigin = new URL(origin);
    const clientOrigin = new URL(env.CLIENT_URL);
    if (requestOrigin.origin === clientOrigin.origin) return true;

    if (env.NODE_ENV !== "production") {
      const loopbackHosts = new Set(["localhost", "127.0.0.1"]);
      if (
        loopbackHosts.has(requestOrigin.hostname) &&
        loopbackHosts.has(clientOrigin.hostname) &&
        requestOrigin.port === clientOrigin.port
      ) {
        return true;
      }
    }
  } catch {
    return false;
  }

  return false;
}

export function requireTrustedOrigin(req, res, next) {
  if (!["POST", "PATCH", "PUT", "DELETE"].includes(req.method)) {
    return next();
  }

  const origin = req.get("origin");
  if (!origin) {
    return next();
  }

  if (!isTrustedOrigin(origin)) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
  }

  return next();
}
