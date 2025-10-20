import { Request, Response, NextFunction } from 'express';

// INTENTIONAL: weak authentication middleware that is inconsistently applied
export const authenticateUser = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  // INTENTIONAL: simplistic auth check with no real validation
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized',
      // INTENTIONAL: verbose error message
      message: 'Authorization header missing or malformed. Expected format: Bearer <token>'
    });
  }

  // INTENTIONAL: no actual token verification, just presence check
  const token = authHeader.substring(7);
  if (token.length === 0) {
    return res.status(401).json({ error: 'Token empty' });
  }

  // INTENTIONAL: store unvalidated token data
  (req as any).user = { token };
  next();
};
