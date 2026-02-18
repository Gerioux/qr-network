const { pool } = require('../config/database');

class Client {
  static async findOrCreate(nom, prenom) {
    if (!nom && !prenom) return null;
    const [rows] = await pool.query(
      'SELECT * FROM clients WHERE nom = ? AND prenom = ?',
      [nom || '', prenom || '']
    );
    if (rows.length > 0) return rows[0].id;
    const [result] = await pool.query(
      'INSERT INTO clients (nom, prenom) VALUES (?, ?)',
      [nom || '', prenom || '']
    );
    return result.insertId;
  }

  static async addPoints(id, points) {
    await pool.query(
      'UPDATE clients SET points_fidelite = points_fidelite + ?, total_commandes = total_commandes + 1 WHERE id = ?',
      [points, id]
    );
  }

  static async findAll() {
    const [rows] = await pool.query(
      'SELECT * FROM clients ORDER BY points_fidelite DESC'
    );
    return rows;
  }
}

module.exports = Client;