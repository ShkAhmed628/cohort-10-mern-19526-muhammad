import { response } from '../utils/ApiResponse.js';
import { uploadNoteImage } from '../services/imageUploadService.js';

export async function uploadImage(req, res, next) {
  try {
    const image = await uploadNoteImage(req.file);
    res.status(201).json(response(image, 'Image uploaded successfully'));
  } catch (error) {
    next(error);
  }
}
