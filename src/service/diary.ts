import type { PoolClient } from 'pg';
import { pool } from '../_database';
import type { DIARY_PARAMS } from '../models/diary';

export const createDiary = async ({
  userId,
  diary
}: DIARY_PARAMS): Promise<string> => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1) 동일 날짜 다이어리 중복 체크
    const resDiaryExist = await client.query(
      `SELECT EXISTS(
     SELECT 1
       FROM diary
      WHERE user_id = $1
        AND date = $2
   ) AS exists`,
      [userId, diary.date]
    );

    if (resDiaryExist.rows[0].exists) {
      throw {
        status: 400,
        message: `Diary already exists on date ${diary.date}`
      };
    }

    // 2) 다이어리 INSERT (tags도 함께 저장)
    const insertDiarySQL = `
      INSERT INTO diary (
        user_id, contents, preview, private, date, tags
      ) VALUES (
        $1, $2, $3, $4, $5, $6
      )
      RETURNING diary_id
    `;
    const {
      rows
    } = await client.query<{
      diary_id: string
    }>(
      insertDiarySQL,
      [
        userId,
        diary.contents,
        diary.preview,
        diary.private,
        diary.date,
        diary.tags
      ]
    );
    const diaryId = rows[0]?.diary_id;
    if (!diaryId) {
      throw {
        status: 500, message: 'Internal server error'
      };
    }

    // 3) tags 테이블 Upsert
    //  - 배열 요소 중복 제거
    const uniqueTags = Array.from(new Set(diary.tags));

    await client.query(`
      INSERT INTO tags (user_id, tag, count)
      SELECT $1, unnest($2::varchar[]), 1
      ON CONFLICT (user_id, tag)
      DO UPDATE SET count = tags.count + 1
    `, [userId, uniqueTags]);

    await client.query('COMMIT');
    return diaryId;

  } catch (e) {
    await client.query('ROLLBACK');
    // 실제 서비스용으로는 e의 메시지를 좀 더 다듬어 노출하세요
    throw {
      status: 500, message: e
    };
  } finally {
    client.release();
  }
};

export const updateDiary = async ({
  userId,
  diary
}: DIARY_PARAMS): Promise<string> => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1) 기존 다이어리 태그 조회
    const existingRes = await client.query<{ tags: string[] }>(
      `SELECT tags
         FROM diary
        WHERE diary_id = $1
          AND user_id = $2`,
      [diary.diaryId, userId]
    );

    if (!existingRes.rows[0] || existingRes.rowCount === 0) {
      throw {
        status: 404,
        message: `Diary ${diary.diaryId} not found for user ${userId}`
      };
    }

    const oldTags = Array.from(new Set(existingRes.rows[0].tags));
    const newTags = Array.from(new Set(diary.tags));

    // 2) 태그 차분 계산
    const removedTags = oldTags.filter((t) => !newTags.includes(t));
    const addedTags = newTags.filter((t) => !oldTags.includes(t));

    // 3) 제거된 태그 count - 1
    if (removedTags.length > 0) {
      await client.query(
        `UPDATE tags
            SET count = count - 1
          WHERE user_id = $1
            AND tag = ANY($2::varchar[])
            AND count > 0`,
        [userId, removedTags]
      );
    }

    // 4) 새로 추가된 태그 upsert
    if (addedTags.length > 0) {
      await client.query(
        `INSERT INTO tags (user_id, tag, count)
          SELECT $1, unnest($2::varchar[]), 1
        ON CONFLICT (user_id, tag)
          DO UPDATE SET count = tags.count + 1`,
        [userId, addedTags]
      );
    }

    // 5) 다이어리 본문 및 태그 업데이트
    await client.query(
      `UPDATE diary
          SET contents = $1,
              preview  = $2,
              private  = $3,
              date     = $4,
              tags     = $5
        WHERE diary_id = $6
          AND user_id  = $7`,
      [
        diary.contents,
        diary.preview,
        diary.private,
        diary.date,
        newTags,
        diary.diaryId,
        userId
      ]
    );

    await client.query('COMMIT');

    return diary.diaryId;
  } catch (e) {
    await client.query('ROLLBACK');
    // production 환경에선 에러 메시지를 적절히 가공하세요
    throw {
      status: 500, message: e
    };
  } finally {
    client.release();
  }
};

/**
 * userId, diaryId에 해당하는 다이어리를 삭제하고
 * 관련 태그 카운트를 동기화합니다.
 */
export const deleteDiary = async (
  userId: string,
  diaryId: string
): Promise<void> => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1) 삭제 대상 다이어리의 tags 배열 조회
    console.log(diaryId, userId);
    const {
      rows, rowCount
    } = await client.query<{
      tags: string[];
    }>(
      `SELECT tags
         FROM diary
        WHERE diary_id = $1
          AND user_id  = $2`,
      [diaryId, userId]
    );
    if (rowCount === 0) {
      throw {
        status: 404, message: 'Diary not found'
      };
    }

    if(rows[0]?.tags) {
      const oldTags = Array.from(new Set(rows[0].tags));

      // 2) tags 테이블 카운터 –1
      if (oldTags.length > 0) {
        await client.query(
          `UPDATE tags
            SET count = count - 1
          WHERE user_id = $1
            AND tag = ANY($2::varchar[])
            AND count > 0`,
          [userId, oldTags]
        );
      }
    }

    // 4) 다이어리 삭제
    await client.query(
      `DELETE FROM diary
        WHERE diary_id = $1
          AND user_id  = $2`,
      [diaryId, userId]
    );

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    // 실제 서비스에서는 에러 메시지 포맷을 일관되게 가공하세요
    throw {
      status: 500,
      message: e
    };
  } finally {
    client.release();
  }
};