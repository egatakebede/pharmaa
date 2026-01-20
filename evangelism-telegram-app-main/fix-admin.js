import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';

async function createAdmin() {
  const db = await open({
    filename: './evangelism.db',
    driver: sqlite3.Database
  });

  // Delete existing admin
  await db.run('DELETE FROM users WHERE email = ?', ['egatakebede7@gmail.com']);
  
  const passwordHash = await bcrypt.hash('Egata@2024', 10);
  const userId = Date.now().toString();

  await db.run(`
    INSERT INTO users (id, name, email, password_hash, role, language) 
    VALUES (?, ?, ?, ?, ?, ?)
  `, [userId, 'Egata Kebede', 'egatakebede7@gmail.com', passwordHash, 'admin', 'en']);

  console.log('Admin created:');
  console.log('Email: egatakebede7@gmail.com');
  console.log('Password: Egata@2024');
  
  await db.close();
}

createAdmin().catch(console.error);