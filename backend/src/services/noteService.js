import sanitizeHtml from 'sanitize-html';
import Note from '../models/Note.js';
const cleanHtml = (content) =>
  sanitizeHtml(content || '', {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
  });
export async function listNotes(
  userId,
  { search = '', sort = 'newest', page = 1, limit = 100 } = {},
) {
  const filter = { user: userId };
  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ title: regex }, { content: regex }];
  }
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 100));
  const [notes, total] = await Promise.all([
    Note.find(filter)
      .sort({ updatedAt: sort === 'oldest' ? 1 : -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Note.countDocuments(filter),
  ]);
  return {
    notes,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      pages: Math.ceil(total / safeLimit),
    },
  };
}
export const getNote = (id, userId) => Note.findOne({ _id: id, user: userId });
export const createNote = (userId, data) =>
  Note.create({
    user: userId,
    title: data.title,
    content: cleanHtml(data.content),
  });
export const updateNote = (id, userId, data) =>
  Note.findOneAndUpdate(
    { _id: id, user: userId },
    {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.content !== undefined
        ? { content: cleanHtml(data.content) }
        : {}),
    },
    { new: true, runValidators: true },
  );
export const deleteNote = (id, userId) =>
  Note.findOneAndDelete({ _id: id, user: userId });
