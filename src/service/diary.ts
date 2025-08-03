import { pool } from '../_database';

export const createDiary = async (userId : string, diary : unknown, tags: string[], imageAction: unknown): Promise<unknown> => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query('BEGIN');

    const resDiary = await client.query(
      `SELECT COUNT(*) AS count
         FROM diary
        WHERE user_id = $1
          AND date = $2
      `,
      [userId, diary.date]
    );

    if (resDiary.rows[0].count > 0) {
      throw {
        status: 400, message: `Diary already exists on date ${diary.date}`
      };
    }

    await client.query('COMMIT');
  } catch {
    await client.query('ROLLBACK');
    throw {
      status: 500, message: 'Internal server error'
    };
  } finally {
    client.release();
  }
};