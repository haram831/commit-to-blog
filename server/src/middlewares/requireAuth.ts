import type { NextFunction, Request, Response } from "express";

export function requireAuth(request: Request, response: Response, next: NextFunction) {
  if (!request.session.githubAccessToken) {
    response.status(401).json({ message: "GitHub login is required." });
    return;
  }

  next();
}
