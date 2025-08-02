import { Router } from 'express';

import userRouter from './user';
import utilRouter from './util';
import relationRouter from './relation';

const routes = Router();

routes.use('/user', userRouter);
routes.use('/relation', relationRouter);
routes.use('/util', utilRouter);

export default routes;
