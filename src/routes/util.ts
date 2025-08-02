import { Router } from 'express';
import { downloadImage } from '../controller/utils';
import { getTime } from '../controller/utils';

const router = Router();

router.get('/image/:token', downloadImage);
router.get('/time', getTime);

export default router;