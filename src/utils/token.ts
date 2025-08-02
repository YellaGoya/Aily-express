import crypto from 'crypto';

export function encodeImageToken(filePath: string) {
  const expire = Date.now() + 30 * 1000;
  const data = `${filePath}:${expire}`;
  const signature= crypto
    .createHmac('sha256', process.env.IMAGE_KEY || 'proper_key')
    .update(data)
    .digest('hex');
  const token = Buffer.from(`${data}:${signature}`).toString('base64');
  return `http://168.107.53.109:3000/util/image/${encodeURIComponent(token)}`;
}

export function decodeImageToken(token: string) {
  const decoded = Buffer.from(token, 'base64').toString('utf-8');
  const [filePath, expire, signature] = decoded.split(':');

  if (Date.now() > parseInt(expire as string, 10)) {
    throw {
      status: 401, message: 'Token expired'
    };
  }

  const expectedSignature = crypto
    .createHmac('sha256', process.env.IMAGE_KEY || 'proper_key')
    .update(`${filePath}:${expire}`)
    .digest('hex');

  if (expectedSignature !== signature) {
    throw {
      status: 401, message: 'Invalid Signature'
    };
  }

  return filePath;
}