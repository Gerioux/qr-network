const { pool } = require('../config/database');

class Category {
  static async findAll() {
    const [rows] = await pool.query(
      'SELECT * FROM categories ORDER BY ordre ASC, nom ASC'
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM categories WHERE id = ?', [id]
    );
    return rows[0];
  }

  static async create(data) {
    const { nom, description, ordre } = data;
    const [result] = await pool.query(
      'INSERT INTO categories (nom, description, ordre) VALUES (?, ?, ?)',
      [nom, description || null, ordre || 0]
    );
    return result.insertId;
  }

  static async update(id, data) {
    const { nom, description, ordre, active } = data;
    const [result] = await pool.query(
      'UPDATE categories SET nom = ?, description = ?, ordre = ?, active = ? WHERE id = ?',
      [nom, description || null, ordre || 0, active !== undefined ? active : true, id]
    );
    return result.affectedRows;
  }

  static async delete(id) {
    const [result] = await pool.query(
      'DELETE FROM categories WHERE id = ?', [id]
    );
    return result.affectedRows;
  }
}

module.exports = Category;