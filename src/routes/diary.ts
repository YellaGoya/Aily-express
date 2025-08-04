import { Router } from 'express';import { deleteDiary, postDiary } from '../controller/diary';
import { uploadDiary } from '../middlewares/uploadWebp';
;

const router = Router();

router.post('/:id', uploadDiary(), postDiary);
router.delete('/:id', deleteDiary);

export default router;