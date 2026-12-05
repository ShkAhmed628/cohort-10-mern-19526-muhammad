import * as users from '../services/userService.js';
import { response } from '../utils/ApiResponse.js';
export async function profile(req, res, next) {
  try {
    res.json(
      response(
        { user: await users.getProfile(req.user.id) },
        'Profile retrieved',
      ),
    );
  } catch (e) {
    next(e);
  }
}
export async function updateProfile(req, res, next) {
  try {
    res.json(
      response(
        {
          user: (
            await users.updateProfile(req.user.id, req.body)
          ).toPublicJSON(),
        },
        'Profile updated',
      ),
    );
  } catch (e) {
    next(e);
  }
}
