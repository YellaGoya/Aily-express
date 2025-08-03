import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

export const postDiary = async (req: Request, res: Response): Promise<void> => {
  // const dir = path.join(process.env.IMAGE_PATH as string, userId, 'temp');
  try{
    const userId = req.params.id as string;

    const imageAction = JSON.parse(req.body.imageAction as string);
    const diary = JSON.parse(req.body.diary as string);

    console.log(JSON.stringify(diary, null, 2));

    res.status(204).send();
  } catch (e) {
    console.log(e);
    res.status(500).send('Internal server error');
  }
};
