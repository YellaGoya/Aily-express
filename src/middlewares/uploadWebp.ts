// src/middleware/uploadWebp.ts
import multer from 'multer';
import fs from 'fs';
import path from 'path';

export function uploadProfile() {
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
      fileSize: 5 * 480 * 480
    },
    fileFilter: (_req, file, cb) => {
      if(file.mimetype === 'image/webp')
        cb(null, true);
      else cb(new Error('WebP만 허용'));
    }
  }).single('image');
}