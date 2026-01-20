import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';

async function createAdmin() {
  const db = await open({
    filename: './evangelism.db',
    driver: sqlite3.Database
  });

  const email = 'egatakebede7@gmail.com';
  const password = 'admin123';
  const passwordHash = await bcrypt.hash(password, 10);

  const existing = await db.get('SELECT * FROM users WHERE email = ?', [email]);
  
  if (existing) {
    console.log('Admin already exists!');
    console.log('Email:', email);
    console.log('Password: admin123');
  } else {
    await db.run(
      'INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [Date.now().toString(), 'Admin', email, passwordHash, 'admin']
    );
    console.log('Admin created successfully!');
    console.log('Email:', email);
    console.log('Password: admin123');
  }

  await db.close();
}

createAdmin();
