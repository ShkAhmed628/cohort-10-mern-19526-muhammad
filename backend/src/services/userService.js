import User from '../models/User.js';
import Note from '../models/Note.js';
export async function getProfile(userId) {
  const [user, totalNotes] = await Promise.all([
    User.findById(userId),
    Note.countDocuments({ user: userId }),
  ]);
  return { ...user.toPublicJSON(), totalNotes };
}
export async function updateProfile(userId, data) {
  return User.findByIdAndUpdate(
    userId,
    {
      ...(data.name || data.fullName
        ? { fullName: (data.name || data.fullName).trim() }
        : {}),
      ...(data.email ? { email: data.email.toLowerCase().trim() } : {}),
    },
    { new: true, runValidators: true },
  );
}
