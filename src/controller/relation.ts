import type { Request, Response } from 'express';
import { insertRequest, deleteRequest as _deleteRequest, insertFriend, deleteFriend as _deleteFriend, updateBlock, deleteBlock as _deleteBlock, selectBlockList, selectFriendList, selectFriendCount, selectRequestList } from '../service/relation';
import { encodeImageToken } from '../utils/token';

export const postRequest = async (req: Request, res:Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const {
      nickname
    } = req.body;

    if( !userId || !nickname) {
      res.status(400).send('User ID and nickname are required');
      return;
    }

    await insertRequest(userId, nickname);

    res.status(204).send();
  } catch (e : any) {
    if (e.status) res.status(e.status).send(e.message);
    else res.status(500).send('Internal server error');
  }
};

export const deleteRequest = async (req: Request, res: Response): Promise<void> => {
  try{
    const userId = req.params.id;
    const {
      nickname
    } = req.body;

    if( !userId || !nickname) {
      res.status(400).send('User ID and nickname are required');
      return;
    }

    await _deleteRequest(userId, nickname);

    res.status(204).send();
  }catch(e: any) {
    if (e.status) res.status(e.status).send(e.message);
    else res.status(500).send('Internal server error');
  }
};

export const getRequestList = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const limit = parseInt(req.query.limit as string, 10) || 15;
    const page = parseInt(req.query.page as string, 10) || 1;

    if (!userId) {
      res.status(400).send('User ID is required');
      return;
    }

    const requests = await selectRequestList(userId, limit, page);

    for (const user of requests) {
      if (user.is_image_exist) {
        user.signed_image = encodeImageToken(`${process.env.IMAGE_PATH}/${user.user_id}/profile.webp`);
      }

      delete user.user_id;
    }

    res.json(requests);
  } catch (e) {
    console.log(e);
    res.status(500).send('Internal server error');
  }
};

export const getFriendCount = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;

    if (!userId) {
      res.status(400).send('User ID is required');
      return;
    }

    const {
      count, randomImageId
    } = await selectFriendCount(userId);

    const signed_image = encodeImageToken(`${process.env.IMAGE_PATH}/${randomImageId}/profile.webp`);

    res.json({
      count, signed_image
    });
  } catch (e) {
    console.log(e);
    res.status(500).send('Internal server error');
  }
};

export const postFriend = async ( req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const {
      nickname
    } = req.body;

    if (!userId || !nickname) {
      res.status(400).send('User ID and nickname are required');
      return;
    }

    await insertFriend(userId, nickname);

    res.status(204).send();
  } catch (e: any) {
    if (e.status) res.status(e.status).send(e.message);
    else res.status(500).send('Internal server error');
  }
};

export const deleteFriend = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const {
      nickname
    } = req.body;

    if (!userId || !nickname) {
      res.status(400).send('User ID and nickname are required');
      return;
    }

    await _deleteFriend(userId, nickname);

    res.status(204).send();
  } catch (e: any) {
    if (e.status) res.status(e.status).send(e.message);
    else res.status(500).send('Internal server error');
  }
};

export const getFriendList = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const limit = parseInt(req.query.limit as string, 10) || 15;
    const page = parseInt(req.query.page as string, 10) || 1;

    if (!userId) {
      res.status(400).send('User ID is required');
      return;
    }

    const friends = await selectFriendList(userId, limit, page);

    for (const user of friends) {
      if (user.is_image_exist) {
        user.signed_image = encodeImageToken(`${process.env.IMAGE_PATH}/${user.user_id}/profile.webp`);
      }

      delete user.user_id;
    }

    res.json(friends);
  } catch (e) {
    console.log(e);
    res.status(500).send('Internal server error');
  }
};

export const postBlock = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const {
      nickname
    } = req.body;

    if (!userId || !nickname) {
      res.status(400).send('User ID and nickname are required');
      return;
    }

    await updateBlock(userId, nickname);

    res.status(204).send();
  } catch (e) {
    console.log(e);
    res.status(500).send('Internal server error');
  }
};

export const deleteBlock = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const {
      nickname
    } = req.body;

    if (!userId || !nickname) {
      res.status(400).send('User ID and nickname are required');
      return;
    }

    await _deleteBlock(userId, nickname);

    res.status(204).send();
  } catch (e) {
    console.log(e);
    res.status(500).send('Internal server error');
  }
};

export const getBlockList = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const limit = parseInt(req.query.limit as string, 10) || 15;
    const page = parseInt(req.query.page as string, 10) || 1;

    console.log(req.query);

    if (!userId) {
      res.status(400).send('User ID is required');
      return;
    }

    const blocked = await selectBlockList(userId, limit, page);

    for (const user of blocked) {
      if (user.is_image_exist) {
        user.signed_image = encodeImageToken(`${process.env.IMAGE_PATH}/${user.user_id}/profile.webp`);
      }

      delete user.user_id;
    }

    res.json(blocked);
  } catch (e) {
    console.log(e);
    res.status(500).send('Internal server error');
  }
};

