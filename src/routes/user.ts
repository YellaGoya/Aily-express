import { Router } from 'express';
import { deleteUserImage, getUserById, getUserByNickname, getUserImage, getUserList, postUserImage, putUserNameDescription, putUserPrivate } from '../controller/user';
import { uploadProfile } from '../middlewares/uploadWebp';

const router = Router();

router.get('/profile/search/:id', getUserById);
router.get('/profile/search', getUserByNickname);

router.put('/profile/:id/update', putUserNameDescription);
router.put('/profile/:id/private', putUserPrivate);

router.get('/profile/:id/image', getUserImage);
router.delete('/profile/:id/image', deleteUserImage);
router.post('/profile/:id/image', uploadProfile(), postUserImage);

router.get('/list', getUserList);

export default router;