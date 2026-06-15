import { Request, Response, NextFunction } from "express";
import { HttpCode, Message } from "../Errors";

/**
 * Oddiy, bog'liqliksiz (in-memory) rate limiter.
 * Bitta IP belgilangan oyna ichida ruxsat etilgan so'rovlar sonidan oshsa
 * 429 qaytaradi. Login/signup kabi endpointlarda brute-force'ni cheklaydi.
 *
 * Eslatma: bitta jarayon xotirasida saqlanadi. Bir nechta instans/klaster
 * ishlatilsa, taqsimlangan store (masalan Redis) bilan almashtirish kerak.
 */
interface RateLimiterOptions {
  windowMs: number; // oyna davomiyligi (ms)
  max: number; // oyna ichida bitta IP uchun maksimal so'rov
}

interface Hit {
  count: number;
  expiresAt: number;
}

export function rateLimiter({ windowMs, max }: RateLimiterOptions) {
  const hits = new Map<string, Hit>();

  // Muddati o'tgan yozuvlarni vaqti-vaqti bilan tozalaymiz (xotira oqib ketmasligi uchun)
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, hit] of hits) {
      if (hit.expiresAt <= now) hits.delete(key);
    }
  }, windowMs);
  // Tozalash intervali Node jarayonini tirik ushlab turmasin
  if (typeof cleanup.unref === "function") cleanup.unref();

  return function (req: Request, res: Response, next: NextFunction): void {
    const key = req.ip ?? req.socket.remoteAddress ?? "unknown";
    const now = Date.now();
    const hit = hits.get(key);

    if (!hit || hit.expiresAt <= now) {
      hits.set(key, { count: 1, expiresAt: now + windowMs });
      return next();
    }

    hit.count += 1;
    if (hit.count > max) {
      const retryAfter = Math.ceil((hit.expiresAt - now) / 1000);
      res.setHeader("Retry-After", String(retryAfter));
      res.status(HttpCode.TOO_MANY_REQUESTS).json({
        code: HttpCode.TOO_MANY_REQUESTS,
        message: Message.TOO_MANY_REQUESTS,
      });
      return;
    }

    next();
  };
}

export default rateLimiter;
