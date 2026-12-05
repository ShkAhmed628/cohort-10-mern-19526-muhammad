import { Router } from 'express';
import mongoose from 'mongoose';
import * as controller from '../controllers/noteController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { noteSchema, noteUpdateSchema } from '../validators/noteValidator.js';
import { ApiError } from '../utils/ApiError.js';
const router = Router();
router.use(requireAuth);
router.param('id', (req, _res, next, id) =>
  mongoose.isValidObjectId(id)
    ? next()
    : next(new ApiError(400, 'Invalid note ID')),
);
router.get('/', controller.list);
router.post('/', validate(noteSchema), controller.create);
router.get('/:id', controller.get);
router.put('/:id', validate(noteUpdateSchema), controller.update);
router.delete('/:id', controller.remove);
export default router;
