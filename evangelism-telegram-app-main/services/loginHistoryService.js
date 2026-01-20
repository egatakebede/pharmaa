import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

let db;
open({
  filename: './evangelism.db',
  driver: sqlite3.Database
}).then(database => {
  db = database;
});

export async function recordLoginAttempt(userId, ipAddress, userAgent) {
  try {
    const loginId = Date.now().toString();
    await db.run(
      'INSERT INTO login_history (id, user_id, ip_address, user_agent, timestamp) VALUES (?, ?, ?, ?, datetime("now"))',
      [loginId, userId, ipAddress, userAgent]
    );
  } catch (error) {
    console.error('Failed to record login attempt:', error);
  }
}