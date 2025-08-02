import { Router } from 'express';
import { deleteBlock, deleteFriend, deleteRequest, getBlockList, getFriendList, postBlock, postFriend, postRequest } from '../controller/relation';

const router = Router();

router.post('/:id/request', postRequest);
router.delete('/:id/request', deleteRequest);

router.post('/:id/friend', postFriend);
router.delete('/:id/friend', deleteFriend);
router.post('/:id/block', postBlock);
router.delete('/:id/block', deleteBlock);

router.get('/:id/friend-list', getFriendList);
router.get('/:id/block-list', getBlockList);

export default router;