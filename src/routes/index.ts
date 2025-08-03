import { Router } from 'express';

import userRouter from './user';
import relationRouter from './relation';
import diaryRouter from './diary';
import utilRouter from './util';

const routes = Router();

routes.use('/user', userRouter);
routes.use('/relation', relationRouter);
routes.use('/diary', diaryRouter);
routes.use('/util', utilRouter);

export default routes;
