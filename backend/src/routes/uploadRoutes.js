import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { imageUpload } from '../middleware/imageUpload.js';
import { uploadImage } from '../controllers/uploadController.js';

const router = Router();
router.post('/image', requireAuth, imageUpload.single('image'), uploadImage);
export default router;
