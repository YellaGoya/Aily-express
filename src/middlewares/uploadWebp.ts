// src/middleware/uploadWebp.ts
import multer from 'multer';
import fs from 'fs';
import path from 'path';

export const uploadProfile = () => {
  return multer({
    storage: multer.diskStorage({
      destination: (req, _file, cb) => {
        const userId = req.params.id as string;

        const dir = path.join(process.env.IMAGE_PATH as string, userId);
        fs.mkdirSync(dir, {
          recursive: true
        });
        cb(null, dir);
      },
      filename: (_req, _file, cb) => {
        cb(null, 'profile.webp');
      }
    }),
    limits: {
      fileSize: 1 * 1024 * 1024
    },
    fileFilter: (_req, file, cb) => {
      if(file.mimetype === 'image/webp')
        cb(null, true);
      else cb(new Error('WebP만 허용'));
    }
  }).single('image');
};

export const uploadDiary = () => {
  return multer({
    storage: multer.diskStorage({
      destination: (req, _file, cb) => {
        const userId = req.params.id as string;

        const dir = path.join(process.env.IMAGE_PATH as string, userId, 'temp');
        fs.mkdirSync(dir, {
          recursive: true
        });
        cb(null, dir);
      },
      filename: (req, file, cb) => {
        let actionMap: Record<string, number> = {
        };

        try {
          actionMap = JSON.parse(req.body.imageAction as string);
        } catch {
          return cb(new Error('imageAction JSON 파싱 실패'), '');
        }

        const uuid = path.parse(file.originalname).name;
        const idx = actionMap[uuid];

        if (idx === undefined) {
          return cb(new Error(`알 수 없는 UUID: ${uuid}`), '');
        }

        // 3) 최종 파일명: {index}.webp
        cb(null, `${idx}.webp`);
      }
    }),
    limits: {
      fileSize: 1 * 1024 * 1024
    },
    fileFilter: (_req, file, cb) => {
      if(file.mimetype === 'image/webp')
        cb(null, true);
      else cb(new Error('WebP만 허용'));
    }
  }).array('image', 3);
};