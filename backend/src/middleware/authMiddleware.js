import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
export async function requireAuth(req, _res, next) {
  try {
    const token =
      req.cookies?.leafnote_token ||
      req.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) throw new ApiError(401, 'Authentication required');
    const payload = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) throw new ApiError(401, 'Authentication required');
    req.user = user;
    next();
  } catch (error) {
    next(
      error instanceof ApiError
        ? error
        : new ApiError(401, 'Invalid or expired authentication'),
    );
  }
}
