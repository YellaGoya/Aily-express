import type { Request, Response } from 'express';
import { promises as fsp } from 'fs';
import path from 'path';
import { createDiary, updateDiary, deleteDiary as _deleteDiary } from '../service/diary';
import { Mutex } from 'async-mutex';
import type { DIARY_PARAMS } from '../models/diary';

const diaryLocks = new Map<string, Mutex>();

const withDiaryLock = async <T>(
  diaryId: string,
  fn: () => Promise<T>
): Promise<T> => {
  if (!diaryLocks.has(diaryId)) {
    diaryLocks.set(diaryId, new Mutex());
  }
  const mutex = diaryLocks.get(diaryId)!;
  return mutex.runExclusive(fn);
};

export const postDiary = async (req: Request, res: Response): Promise<void> => {
  let tmpDir = '';
  let destDir = '';
  let diaryId = '';

  try{
    const userId = req.params.id as string;
    tmpDir = path.join(process.env.IMAGE_PATH as string, userId, 'temp');

    const data ={
      userId
    } as DIARY_PARAMS;

    if(req.body.imageAction)
      data.imageAction = JSON.parse(req.body.imageAction);

    if(req.body.diary)
      data.diary = JSON.parse(req.body.diary);
    else res.status(400).send('diary is required');

    if(data.diary.diaryId) {
      diaryId = data.diary.diaryId;
      await updateDiary(data);
    } else {
      diaryId = await createDiary(data);
    }
    destDir = path.join(process.env.IMAGE_PATH as string, userId, diaryId);

    await withDiaryLock(diaryId, async () => {
      // 1) 디렉토리 준비
      await fsp.mkdir(destDir, {
        recursive: true
      });

      // 2) prev 디렉토리로 옮길 기존 파일 개수 조회
      const prevFiles = await fsp.readdir(destDir);
      const prevLength = prevFiles.length;

      await fsp.mkdir(path.join(destDir, 'prev'), {
        recursive: true
      });

      // 3) 기존 파일을 prev 안으로 이동
      for (let i = 0; i < prevLength; i++) {
        const src = path.join(destDir, `${i}.webp`);
        const dst = path.join(destDir, 'prev', `${i}.webp`);
        await fsp.rename(src, dst);
      }

      // 4) 새 이미지들 이동
      for (let i = 0; i < data.imageAction!.length; i++) {
        const name = data.imageAction![i];
        const src =
          name < 3
            ? path.join(destDir, 'prev', `${name}.webp`)
            : path.join(tmpDir, name);
        const dst = path.join(destDir, `${i}.webp`);

        // 파일이 실제로 존재하는지 간단 체크
        // if (!(await fs.stat(src).catch(() => false))) throw new Error(`Missing ${src}`);
        await fsp.rename(src, dst);
      }
    });

    res.send(diaryId);
  } catch (e) {
    console.log('error!!!!!!', e);
    res.status(500).send('Internal server error');
  } finally {
    await fsp.rm(tmpDir, {
      recursive: true
    });
    await fsp.rm(path.join(destDir, 'prev'), {
      recursive: true
    });
  }
};

export const deleteDiary = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.id as string;
    const diaryId = req.body.diaryId as string;

    await _deleteDiary(userId, diaryId);

    await fsp.rm(path.join(process.env.IMAGE_PATH as string, userId, diaryId), {
      recursive: true
    });

    res.status(204).send();
  } catch (e) {
    console.log(e);
    res.status(500).send('Internal server error');
  }
};