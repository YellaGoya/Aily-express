import type { Request, Response } from 'express';
import { decodeImageToken } from '../utils/token';
import moment from 'moment-timezone';

export const getTime = async (req: Request, res:Response): Promise<void> => {
  const timezone = req.query.timezone as string;
  if (!timezone || !moment.tz.zone(timezone)) {
    res.status(400).send('유효한 타임존을 쿼리로 전달하세요. 예: ?timezone=Asia/Seoul');
  }

  const localized = moment().tz(timezone);
  const data = {
    year: localized.year(),
    month: localized.month() + 1,
    day: localized.date(),
    hour: localized.hour(),
    minute: localized.minute()
  };

  res.json(data);
};

export const downloadImage = async (req: Request, res: Response) : Promise<void> => {
  try{
    const token = req.params.token;

    if (!token) {
      res.status(400).send('User ID is required');
      return;
    }

    const imagePath = decodeImageToken(token);

    res.sendFile(imagePath as string, (e) => {
      if(e) res.status(404).send('Image not found');
    });
  } catch(e : any) {
    if(e.status) res.status(e.status).send(e.message || 'Unauthorized');
    else res.status(500).send('Internal server error');
  }
};