const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+03:00'
});

const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('Connexion MySQL etablie avec succes');
    connection.release();
  } catch (error) {
    console.error('Erreur de connexion MySQL :', error.message);
    process.exit(1);
  }
};

module.exports = { pool, testConnection };