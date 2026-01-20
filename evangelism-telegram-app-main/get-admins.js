import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function getAdmins() {
  const db = await open({
    filename: './evangelism.db',
    driver: sqlite3.Database
  });

  const admins = await db.all('SELECT email, name, role FROM users WHERE role = ?', ['admin']);
  
  console.log('========================================');
  console.log('ADMIN ACCOUNTS');
  console.log('========================================');
  
  if (admins.length === 0) {
    console.log('No admin accounts found!');
    console.log('Run: node create-admin.js');
  } else {
    admins.forEach((admin, i) => {
      console.log(`\nAdmin ${i + 1}:`);
      console.log('Email:', admin.email);
      console.log('Name:', admin.name);
    });
    console.log('\nNote: Passwords are hashed in database');
  }
  
  console.log('========================================');
  await db.close();
}

getAdmins();
