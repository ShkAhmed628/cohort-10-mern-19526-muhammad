import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
export const register = async (data) => {
  const fullName = (data.fullName || data.name).trim();
  if (await User.exists({ email: data.email.toLowerCase() }))
    throw new ApiError(409, 'An account with this email already exists');
  const user = await User.create({
    fullName,
    email: data.email,
    password: data.password,
  });
  return user;
};
export const login = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+password',
  );
  if (!user || !(await bcrypt.compare(password, user.password)))
    throw new ApiError(401, 'Email or password is incorrect');
  return user;
};
