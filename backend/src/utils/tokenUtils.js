import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
export const cookieOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production' || env.COOKIE_SAME_SITE === 'none',
  sameSite: env.COOKIE_SAME_SITE,
  path: '/',
  maxAge: 24 * 60 * 60 * 1000,
});
export const createToken = (userId) =>
  jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
