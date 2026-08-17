import type { VercelRequest, VercelResponse } from '@vercel/node';

type Handler = (req: VercelRequest, res: VercelResponse) => Promise<unknown>;

// Every handler gets wrapped in this so a thrown DB/auth error becomes a
// real JSON {error} response instead of Vercel's opaque platform 500 page.
export function withErrorHandling(handler: Handler) {
  return async (req: VercelRequest, res: VercelResponse) => {
    try {
      await handler(req, res);
    } catch (e) {
      console.error(e);
      const message = e instanceof Error ? e.message : 'Internal server error';
      res.status(500).json({ error: message });
    }
  };
}
