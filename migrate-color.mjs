import mysql from 'mysql2/promise';

async function migrate() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  try {
    // Check if color column exists
    const [columns] = await connection.query("SHOW COLUMNS FROM customerGroups LIKE 'color'");
    
    if (columns.length === 0) {
      console.log('Adding color column...');
      await connection.query("ALTER TABLE customerGroups ADD COLUMN color VARCHAR(7) DEFAULT '#3b82f6'");
      console.log('✓ Color column added successfully');
    } else {
      console.log('✓ Color column already exists');
    }
  } catch (error) {
    console.error('Migration failed:', error.message);
  } finally {
    await connection.end();
  }
}

migrate();
