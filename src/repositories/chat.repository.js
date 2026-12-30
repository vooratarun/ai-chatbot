import { pool } from "../config/database.js";

export async function createConversation(title = "New conversation") {
  const result = await pool.query(
    `INSERT INTO conversations (title) VALUES ($1) RETURNING *`,
    [title]
  );
  return result.rows[0];
}

export async function getConversation(id) {
  const result = await pool.query(
    `SELECT * FROM conversations WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
}

export async function listConversations() {
  const result = await pool.query(
    `SELECT * FROM conversations ORDER BY updated_at DESC`
  );
  return result.rows;
}

export async function getMessages(conversationId, limit = 20) {
  const result = await pool.query(
    `SELECT id, role, content, created_at
       FROM messages
      WHERE conversation_id = $1
      ORDER BY created_at DESC, id DESC
      LIMIT $2`,
    [conversationId, limit]
  );
  return result.rows.reverse();
}

export async function saveMessage(conversationId, role, content) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `INSERT INTO messages (conversation_id, role, content)
       VALUES ($1, $2, $3) RETURNING *`,
      [conversationId, role, content]
    );
    await client.query(
      `UPDATE conversations SET updated_at = NOW() WHERE id = $1`,
      [conversationId]
    );
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteConversation(id) {
  const result = await pool.query(
    `DELETE FROM conversations WHERE id = $1 RETURNING id`,
    [id]
  );
  return result.rowCount > 0;
}
