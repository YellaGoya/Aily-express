import type { PoolClient } from 'pg';
import { pool, query } from '../_database/index';
import fs from 'fs';
import path from 'path';
import type { USER } from '../models/user';

export const selectUserById = async (userId : string): Promise<USER> => {
  const {
    rows
  } = await query('SELECT email, username, nickname, description, private, login_type FROM users WHERE user_id = $1', [userId]);

  return rows[0];
};

export const selectUserByNickname = async (nickname: string): Promise<USER> => {
  const {
    rows
  } = await query('SELECT nickname, description, private FROM users WHERE nickname = $1', [nickname]);

  return rows[0];
};

export const updateUserNameDescription = async (userId: string, opts: {name : string, description: string} ): Promise<void> => {
  const client: PoolClient = await pool.connect();

  try{
    await client.query('BEGIN');

    if(opts.name) {
      const updateQuery = `
        WITH existing_nums AS (
            SELECT (regexp_replace(nickname, '^.*#', ''))::int AS num
              FROM users
            WHERE username = $1
              AND nickname ~ ($1 || '#[0-9]+')  -- <- 전체 표현식을 괄호로 감쌈
            FOR UPDATE
        ),
        slots AS (
            SELECT generate_series(1, COALESCE(MAX(num), 0) + 1) AS n
              FROM existing_nums
        ),
        first_missing AS (
            SELECT MIN(s.n) AS missing
              FROM slots s
              LEFT JOIN existing_nums e ON e.num = s.n
            WHERE e.num IS NULL
        )
        UPDATE users u
          SET username = $1,
              nickname = $1 || '#' || fm.missing
          FROM first_missing fm
        WHERE u.user_id = $2;
      `;

      await client.query(updateQuery, [opts.name, userId]);
    }

    if(opts.description) {
      await client.query('UPDATE users SET description = $1 WHERE user_id = $2', [opts.description, userId]);
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');

    throw error;
  } finally {
    client.release();
  }
};

export const updateUserPrivate = async (userId: string, isPrivate: boolean): Promise<void> => {
  await query('UPDATE users SET private = $1 WHERE user_id = $2', [isPrivate, userId]);
};

export const updateUserProfileImage = async (userId: string): Promise<void> => {
  await query('UPDATE users SET is_image_exist = true WHERE user_id = $1', [userId]);
};

export const deleteUserProfileImage = async (userId: string): Promise<void> => {
  await query('UPDATE users SET is_image_exist = false WHERE user_id = $1', [userId]);

  await fs.unlink(path.join(process.env.IMAGE_PATH as string, userId, 'profile.webp'), (e) => {
    if (e) throw e;
  });
};

export const selectUserList = async (search: string, limit: number, page: number): Promise<USER[]> => {
  const offset = (page - 1) * limit;
  const pattern = `%${search}%`;

  const {
    rows
  } = await query(
    `
      SELECT 
        user_id,
        nickname,
        private,
        is_image_exist
      FROM users
      WHERE nickname LIKE $1
      ORDER BY nickname ASC, user_id ASC
      LIMIT $2
      OFFSET $3
    `,
    [pattern, limit, offset]
  );

  return rows;
};