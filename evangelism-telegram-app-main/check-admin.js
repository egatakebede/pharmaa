import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';

async function checkAndFixAdmin() {
  const db = await open({
    filename: './evangelism.db',
    driver: sqlite3.Database
  });

  // Check existing admin users
  const admins = await db.all('SELECT * FROM users WHERE role = ?', ['admin']);
  console.log('Existing admin users:', admins);

  // Delete existing admin and create new one
  await db.run('DELETE FROM users WHERE email = ?', ['egatakebede7@gmail.com']);
  
  const passwordHash = await bcrypt.hash('Admin2024!', 10);
  const userId = Date.now().toString();

  await db.run(`
    INSERT INTO users (id, name, email, password_hash, role, language) 
    VALUES (?, ?, ?, ?, ?, ?)
  `, [userId, 'Egata Kebede', 'egatakebede7@gmail.com', passwordHash, 'admin', 'en']);

  console.log('Admin recreated with credentials:');
  console.log('Email: egatakebede7@gmail.com');
  console.log('Password: Admin2024!');
  
  await db.close();
}

checkAndFixAdmin().catch(console.error);