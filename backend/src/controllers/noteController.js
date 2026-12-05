import * as notes from '../services/noteService.js';
import { ApiError } from '../utils/ApiError.js';
import { response } from '../utils/ApiResponse.js';
import { logger } from '../logger/logger.js';
import { cleanupRemovedNoteImages } from '../services/imageUploadService.js';
export async function list(req, res, next) {
  try {
    const result = await notes.listNotes(req.user.id, req.query);
    res.json(response(result, 'Notes retrieved successfully'));
  } catch (e) {
    next(e);
  }
}
export async function get(req, res, next) {
  try {
    const note = await notes.getNote(req.params.id, req.user.id);
    if (!note) throw new ApiError(404, 'Note not found');
    res.json(response({ note }, 'Note retrieved'));
  } catch (e) {
    next(e);
  }
}
export async function create(req, res, next) {
  try {
    const note = await notes.createNote(req.user.id, req.body);
    logger.info({ userId: req.user.id, noteId: note.id }, 'Note created');
    res.status(201).json(response({ note }, 'Note created'));
  } catch (e) {
    next(e);
  }
}
export async function update(req, res, next) {
  try {
    const previous = await notes.getNote(req.params.id, req.user.id);
    const note = await notes.updateNote(req.params.id, req.user.id, req.body);
    if (!note) throw new ApiError(404, 'Note not found');
    if (req.body.content !== undefined)
      await cleanupRemovedNoteImages(previous?.content, note.content);
    logger.info({ userId: req.user.id, noteId: note.id }, 'Note updated');
    res.json(response({ note }, 'Note updated'));
  } catch (e) {
    next(e);
  }
}
export async function remove(req, res, next) {
  try {
    const note = await notes.deleteNote(req.params.id, req.user.id);
    if (!note) throw new ApiError(404, 'Note not found');
    await cleanupRemovedNoteImages(note.content);
    logger.info({ userId: req.user.id, noteId: note.id }, 'Note deleted');
    res.json(response({}, 'Note deleted'));
  } catch (e) {
    next(e);
  }
}
