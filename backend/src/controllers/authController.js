import * as authService from '../services/authService.js';
import { createToken, cookieOptions } from '../utils/tokenUtils.js';
import { response } from '../utils/ApiResponse.js';
import { logger } from '../logger/logger.js';
export async function register(req, res, next) {
  try {
    const user = await authService.register(req.body);
    res.cookie('leafnote_token', createToken(user.id), cookieOptions());
    logger.info({ userId: user.id }, 'User registered');
    res
      .status(201)
      .json(response({ user: user.toPublicJSON() }, 'Account created'));
  } catch (error) {
    next(error);
  }
}
export async function login(req, res, next) {
  try {
    const user = await authService.login(req.body);
    res.cookie('leafnote_token', createToken(user.id), cookieOptions());
    logger.info({ userId: user.id }, 'User logged in');
    res.json(response({ user: user.toPublicJSON() }, 'Logged in'));
  } catch (error) {
    logger.warn('Login attempt failed');
    next(error);
  }
}
export function logout(_req, res) {
  res.clearCookie('leafnote_token', { ...cookieOptions(), maxAge: undefined });
  res.json(response({}, 'Logged out'));
}
export function me(req, res) {
  res.json(response({ user: req.user.toPublicJSON() }, 'Current user'));
}
