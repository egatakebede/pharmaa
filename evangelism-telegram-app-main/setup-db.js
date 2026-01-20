import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import fs from 'fs';

async function setupDatabase() {
  try {
    const db = await open({
      filename: './evangelism.db',
      driver: sqlite3.Database
    });

    const schema = fs.readFileSync('./database-sqlite.sql', 'utf8');
    await db.exec(schema);

    console.log('Database setup completed successfully');
    await db.close();
  } catch (error) {
    console.error('Database setup failed:', error);
    process.exit(1);
  }
}

setupDatabase();