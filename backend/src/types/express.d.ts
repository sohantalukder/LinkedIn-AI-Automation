import type { JwtUser } from "../services/token.service.js";

declare global {
  namespace Express {
    interface Request {
      user?: JwtUser;
    }
  }
}

export {};

