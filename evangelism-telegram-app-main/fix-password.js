import bcrypt from 'bcrypt';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function updateAdminPassword() {
  const password = 'Admin@2024!';
  const email = 'egatakebede7@gmail.com';
  
  try {
    // Generate hash
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    console.log('Generated hash:', passwordHash);
    
    // Update database
    const db = await open({
      filename: './evangelism.db',
      driver: sqlite3.Database
    });
    
    await db.run(
      'UPDATE users SET password_hash = ? WHERE email = ?',
      [passwordHash, email]
    );
    
    console.log('Password updated successfully');
    
    // Verify the update
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    console.log('Updated user:', {
      id: user.id,
      email: user.email,
      role: user.role,
      password_hash: user.password_hash
    });
    
    await db.close();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

updateAdminPassword();