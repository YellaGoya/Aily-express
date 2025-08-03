import { Router } from 'express';import { postDiary } from '../controller/diary';
import { uploadDiary } from '../middlewares/uploadWebp';
;

const router = Router();

router.post('/:id/write', uploadDiary(), postDiary);

export default router;