import type { Request, Response } from 'express';
import { deleteUserProfileImage, selectUserById, selectUserByNickname, selectUserList, updateUserNameDescription, updateUserPrivate, updateUserProfileImage } from '../service/user';
import { encodeImageToken } from '../utils/token';

/**
 * TODO: 오늘의 다이어리 투두 포함시켜야함
 */
export const getUserById = async ( req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    if (typeof userId !== 'string') {
      res.status(400).send('User ID is required and must be a string');
      return;
    }

    const user = await selectUserById(userId);

    if (!user) {
      res.status(404).send('User not found');
      return;
    }

    res.json(user);
  } catch {
    res.status(500).send('Internal server error');
  }
};

export const getUserByNickname = async ( req: Request, res: Response): Promise<void> => {
  try {
    const {
      nickname
    } = req.body;

    if (typeof nickname !== 'string') {
      res.status(400).send('User Nickname is required and must be a string');
      return;
    }

    const user = await selectUserByNickname(nickname);

    if (!user) {
      res.status(404).send('User not found');
      return;
    }

    res.json(user);
  } catch {
    res.status(500).send('Internal server error');
  }
};

export const putUserNameDescription = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const {
      name, description
    } = req.body;

    if( !userId || (! name && !description)) {
      res.status(400).send('Invalid input');
      return;
    };

    await updateUserNameDescription(userId, {
      name, description
    });

    const user = await selectUserById(userId);
    res.json(user);
  } catch{
    res.status(500).send('Internal server error');
  }
};

export const putUserPrivate = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;
    const isPrivate = req.body.private;

    if (!userId || typeof isPrivate !== 'boolean') {
      res.status(400).send('Invalid input');
      return;
    }

    await updateUserPrivate(userId, isPrivate);
    res.status(204).send();
  } catch {
    res.status(500).send('Internal server error');
  }
};

export const postUserImage = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.params.id;
    const file = req.file;

    if (!userId || !file) {
      res.status(400).json({
        message: 'userId 또는 image 파일이 필요합니다.'
      });
      return;
    }

    await updateUserProfileImage(userId);

    // 파일 저장은 multer가 담당 → file.path에 최종 위치가 담겨 있음
    // file.path 예시: '/mnt/aily/1234/profile.webp'

    // (선택) DB에 경로나 파일명 기록
    // await updateUserProfilePath(userId, file.path);

    // 성공 응답
    res.status(204).send();
  } catch(e) {
    console.log(e);
    res.status(500).send('Internal server error');
  }
};

export const deleteUserImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;

    if (!userId) {
      res.status(400).send('User ID is required');
      return;
    }

    // 이미지 삭제 로직 (예: 파일 시스템에서 삭제)
    // await deleteUserProfileImage(userId);

    // DB에서 이미지 존재 여부 업데이트
    await deleteUserProfileImage(userId);

    res.status(204).send();
  } catch {
    res.status(500).send('Internal server error');
  }
};

export const getUserImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;

    if (!userId) {
      res.status(400).send('User ID is required');
      return;
    }

    const endcodedUrl = encodeImageToken(`${process.env.IMAGE_PATH}/${userId}/profile.webp`);

    res.send(endcodedUrl);
  } catch {
    res.status(500).send('Internal server error');
  }
};

export const getUserList = async (req: Request, res: Response): Promise<void> => {
  try {
    const search = req.query.search as string || '';
    const limit = parseInt(req.query.limit as string, 10) || 15;
    const page = parseInt(req.query.page as string, 10) || 1;

    if (isNaN(limit) || isNaN(page)) {
      res.status(400).send('Invalid limit or page');
      return;
    }

    const users = await selectUserList(search, limit, page);

    for (const user of users) {
      if (user.is_image_exist) {
        user.signed_image = encodeImageToken(`${process.env.IMAGE_PATH}/${user.user_id}/profile.webp`);
      }

      delete user.user_id;
    }

    res.json(users);
  } catch {
    res.status(500).send('Internal server error');
  }
};