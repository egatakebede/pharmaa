import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';

async function createSimpleAdmin() {
  const db = await open({
    filename: './evangelism.db',
    driver: sqlite3.Database
  });

  // Delete any existing admin
  await db.run('DELETE FROM users WHERE email = ?', ['admin@test.com']);
  
  const passwordHash = await bcrypt.hash('admin123', 10);
  const userId = Date.now().toString();

  await db.run(`
    INSERT INTO users (id, name, email, password_hash, role, language) 
    VALUES (?, ?, ?, ?, ?, ?)
  `, [userId, 'Admin User', 'admin@test.com', passwordHash, 'admin', 'en']);

  console.log('Simple admin created:');
  console.log('Email: admin@test.com');
  console.log('Password: admin123');
  
  await db.close();
}

createSimpleAdmin().catch(console.error);