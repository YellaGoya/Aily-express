import { pool, query } from '../_database';
import type { FRIEND_COUNT } from '../models/relation';
import type { USER } from '../models/user';

export const insertRequest = async (userId: string, nickname:string) : Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const resUser = await client.query(
      `SELECT user_id
         FROM users
        WHERE nickname = $1`,
      [nickname]
    );
    if (resUser.rowCount === 0) {
      throw {
        status: 404, message: 'User not found'
      };
    }

    const targetUserId = resUser.rows[0].user_id;

    const resReq = await client.query(
      `SELECT 1
        FROM request
       WHERE user_id = $1
         AND target_id = $2`,
      [userId, targetUserId]
    );
    if ((resReq.rowCount ?? 0) > 0) {
      throw {
        status: 400, message: 'Request already exists'
      };
    }

    const resRel = await client.query(
      `SELECT 1
         FROM relation
        WHERE (user_a = $1 AND user_b = $2)
           OR (user_a = $2 AND user_b = $1)`,
      [userId, targetUserId]
    );
    if ((resRel.rowCount ?? 0) > 0) {
      throw new Error('이미 친구이거나 관계가 존재합니다.');
    }

    await client.query(
      `INSERT INTO request (user_id, target_id)
           VALUES ($1, $2)`,
      [userId, targetUserId]
    );

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
};

export const deleteRequest = async (userId: string, nickname: string): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const resUser = await client.query(
      `SELECT user_id
         FROM users
        WHERE nickname = $1`,
      [nickname]
    );
    if (resUser.rowCount === 0) {
      throw {
        status: 404, message: 'User not found'
      };
    }

    const targetUserId = resUser.rows[0].user_id;

    await client.query(
      `DELETE FROM request
           WHERE user_id = $1 AND target_id = $2
           OR user_id = $2 AND target_id = $1`,
      [userId, targetUserId]
    );

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
};

export const selectRequestList = async (userId: string, limit: number, page: number): Promise<USER[]> => {
  const offset = (page - 1) * limit;

  console.log(userId, limit, page);
  const {
    rows
  } = await query(
    `
      SELECT
        u.user_id,
        u.nickname,
        u.is_image_exist,
        r.created
      FROM
        request r
        JOIN users u
          ON u.user_id = r.user_id
      WHERE
        r.target_id = $1
      ORDER BY
        r.created DESC
      LIMIT
        $2
      OFFSET
        $3;
    `,
    [userId, limit, offset]
  );

  return rows;
};

export const insertFriend = async (userId: string, nickname: string): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const resUser = await client.query(
      `SELECT user_id
         FROM users
        WHERE nickname = $1`,
      [nickname]
    );
    if (resUser.rowCount === 0) {
      throw {
        status: 404, message: 'User not found'
      };
    }

    const targetUserId = resUser.rows[0].user_id;

    const resRel = await client.query(
      `SELECT 1
         FROM relation
        WHERE (user_a = $1 AND user_b = $2)
           OR (user_a = $2 AND user_b = $1)`,
      [userId, targetUserId]
    );
    if ((resRel.rowCount ?? 0) > 0) {
      throw {
        status: 400, message: 'Relation already exists'
      };
    }

    const resReq = await client.query(
      `DELETE FROM request
           WHERE user_id = $2 AND target_id = $1`,
      [userId, targetUserId]
    );
    if (resReq.rowCount === 0) {
      throw {
        status: 400, message: 'No request found to accept'
      };
    }

    await client.query(
      `INSERT INTO relation (user_a, user_b, is_friend)
           VALUES ($1, $2, true)`,
      [userId, targetUserId]
    );

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
};

export const deleteFriend = async (userId: string, nickname: string): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const resUser = await client.query(
      `SELECT user_id
         FROM users
        WHERE nickname = $1`,
      [nickname]
    );
    if (resUser.rowCount === 0) {
      throw {
        status: 404, message: 'User not found'
      };
    }

    const targetUserId = resUser.rows[0].user_id;

    await client.query(
      `DELETE FROM relation
           WHERE user_a = $1 AND user_b = $2
           OR user_a = $2 AND user_b = $1`,
      [userId, targetUserId]
    );

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
};

export const selectFriendList = async (userId: string, limit: number, page: number): Promise<USER[]> => {
  const offset = (page - 1) * limit;

  const {
    rows
  } = await query(
    `
      SELECT
        u.user_id,
        u.nickname,
        u.is_image_exist,
        r.created
      FROM
        relation r
        JOIN users u
          ON u.user_id = CASE
            WHEN r.user_a = $1 THEN r.user_b
            ELSE r.user_a
          END
      WHERE
        (r.user_a = $1 OR r.user_b = $1)
        AND r.is_friend = true
      ORDER BY
        r.created DESC
      LIMIT
        $2
      OFFSET
        $3;
    `,
    [userId, limit, offset]
  );

  return rows;
};

export const updateBlock = async (userId: string, nickname: string): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const resUser = await client.query(
      `SELECT user_id
         FROM users
        WHERE nickname = $1`,
      [nickname]
    );
    if (resUser.rowCount === 0) {
      throw {
        status: 404, message: 'User not found'
      };
    }

    const targetUserId = resUser.rows[0].user_id;

    await client.query(
      `DELETE FROM request
           WHERE user_id = $1 AND target_id = $2
           OR user_id = $2 AND target_id = $1`,
      [userId, targetUserId]
    );

    const resRel = await client.query(
      `UPDATE relation
         SET user_a = $1, 
             user_b = $2, 
             is_friend = false,
             created = now()
       WHERE (user_a = $1 AND user_b = $2)
          OR (user_a = $2 AND user_b = $1)`,
      [userId, targetUserId]
    );

    if (resRel.rowCount === 0) {
      await client.query(
        `INSERT INTO relation (user_a, user_b, is_friend)
           VALUES ($1, $2, false)`,
        [userId, targetUserId]
      );
    }

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
};

export const deleteBlock = async (userId: string, nickname: string): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const resUser = await client.query(
      `SELECT user_id
         FROM users
        WHERE nickname = $1`,
      [nickname]
    );
    if (resUser.rowCount === 0) {
      throw {
        status: 404, message: 'User not found'
      };
    }

    const targetUserId = resUser.rows[0].user_id;

    await client.query(
      `DELETE FROM relation
           WHERE user_a = $1 AND user_b = $2`,
      [userId, targetUserId]
    );

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
};

export const selectBlockList = async (userId: string, limit: number, page: number): Promise<USER[]> => {
  const offset = (page - 1) * limit;

  const {
    rows
  } = await query(
    `
      SELECT
        u.user_id,
        u.nickname,
        u.is_image_exist,
        r.created
      FROM
        relation r
        JOIN users u
          ON u.user_id = r.user_b
      WHERE
        r.user_a    = $1
        AND r.is_friend = false
      ORDER BY
        r.created DESC
      LIMIT
        $2
      OFFSET
        $3;
    `,
    [userId, limit, offset]
  );

  return rows;
};

export const selectFriendCount = async (userId: string): Promise<FRIEND_COUNT> => {
  const client = await pool.connect();

  const result = {
  } as FRIEND_COUNT;

  try {
    await client.query('BEGIN');

    const resCount = await client.query(
      `
        SELECT COUNT(*) AS count
        FROM relation r
        WHERE
          (r.user_a = $1 OR r.user_b = $1)
          AND r.is_friend = true;
      `,
      [userId]
    );

    result.count = resCount.rows[0].count;

    if(!result.count) return result;

    const resRandomImageId = await client.query(
      `
        SELECT friend_id
        FROM (
          SELECT
            CASE WHEN r.user_a = $1 THEN r.user_b ELSE r.user_a END AS friend_id
          FROM relation r
          JOIN users u
            ON u.user_id = CASE
              WHEN r.user_a = $1 THEN r.user_b
              ELSE r.user_a
            END
          WHERE
            (r.user_a = $1 OR r.user_b = $1)
            AND r.is_friend = true
            AND u.is_image_exist = true
        ) sub
        ORDER BY random()
        LIMIT 1;
      `,
      [userId]
    );

    result.randomImageId = resRandomImageId.rows[0].friend_id;

    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
};