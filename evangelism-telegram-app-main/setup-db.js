const pg = require('pg');
const fs = require('fs');
const path = require('path');

const { Pool } = pg;

// Database connection
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'evangelism',
  password: 'password',
  port: 5432,
});

async function setupDatabase() {
  try {
    console.log('Setting up database...');
    
    // Read SQL file
    const sqlFile = fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf8');
    
    // Execute SQL
    await pool.query(sqlFile);
    
    console.log('Database setup completed successfully!');
    console.log('Default admin credentials:');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');
    
  } catch (error) {
    console.error('Database setup failed:', error.message);
  } finally {
    await pool.end();
  }
}

setupDatabase();