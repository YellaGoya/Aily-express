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
      if (file.mimetype === 'image/webp') {
        // 정상 처리
        return cb(null, true);
      }

      // 단순히 거부하고 싶다면 두 번째 인자 false
      // cb(null, false);

      // 업로드 자체를 중단시키고 에러 리턴하려면,
      // 두 번째 인자를 명시적으로 false로 넘겨주세요
      cb(new Error('WebP만 허용'));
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
      filename: (_req, file, cb) => {
        cb(null, file.originalname);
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
  }).array('images', 3);
};