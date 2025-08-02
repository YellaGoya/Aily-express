import {Pool, type QueryResultRow} from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new Pool({
  user: 'aily',
  host: 'localhost',
  database: 'aily',
  password: process.env.DB_PASSWORD,
  port: 50000,
});

// DB 쿼리 함수 래퍼
export const query = async (
  text: string,
  params?: unknown[]
): Promise<QueryResultRow> => {
  const res = await pool.query<QueryResultRow>(text, params);

  return res;
};