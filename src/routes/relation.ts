import { Router } from 'express';
import { deleteBlock, deleteFriend, deleteRequest, getBlockList, getFriendCount, getFriendList, getRequestList, postBlock, postFriend, postRequest } from '../controller/relation';

const router = Router();

router.post('/:id/request', postRequest);
router.delete('/:id/request', deleteRequest);
router.get('/:id/request-list', getRequestList);

router.get('/:id/friend-info', getFriendCount);
router.post('/:id/friend', postFriend);
router.delete('/:id/friend', deleteFriend);
router.get('/:id/friend-list', getFriendList);

router.post('/:id/block', postBlock);
router.delete('/:id/block', deleteBlock);
router.get('/:id/block-list', getBlockList);

export default router;