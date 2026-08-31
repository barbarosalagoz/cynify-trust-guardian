/**
 * Paddle.js loader.
 *
 * One instance per page load, initialised lazily on first use rather than at
 * module import: the marketing site must render fully with Paddle
 * unconfigured or unreachable, so nothing here runs until a visitor actually
 * reaches for a checkout.
 */
import { initializePaddle, type Paddle } from "@paddle/paddle-js";
import { resolvePaddleConfig, type PaddleEnvironment } from "@/lib/paddleCatalog";

export interface PaddleInstance {
  paddle: Paddle | null;
  environment: PaddleEnvironment | null;
  error: string | null;
}

let cached: Promise<PaddleInstance> | null = null;

export function loadPaddle(): Promise<PaddleInstance> {
  if (cached) return cached;

  cached = (async (): Promise<PaddleInstance> => {
    const config = resolvePaddleConfig();
    if (config.error) {
      // Loud, once, with the specific reason. Never a silent fallback to an
      // environment we guessed.
      console.error(`[paddle] not configured: ${config.error}`);
      return { paddle: null, environment: null, error: config.error };
    }

    try {
      const paddle = await initializePaddle({
        environment: config.environment as PaddleEnvironment,
        token: config.clientToken as string,
      });
      if (!paddle) {
        return { paddle: null, environment: null, error: "paddle_init_returned_undefined" };
      }
      return { paddle, environment: config.environment, error: null };
    } catch (err) {
      const message = err instanceof Error ? err.message : "paddle_init_failed";
      console.error(`[paddle] initialisation failed: ${message}`);
      return { paddle: null, environment: null, error: message };
    }
  })();

  return cached;
}

/** Test seam: drops the memoised instance. */
export function resetPaddleForTest(): void {
  cached = null;
}
