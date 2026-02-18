const { pool } = require('../config/database');

class Table {
  static async findAll() {
    const [rows] = await pool.query(
      'SELECT * FROM tables_restaurant ORDER BY numero ASC'
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM tables_restaurant WHERE id = ?', [id]
    );
    return rows[0];
  }

  static async findByNumero(numero) {
    const [rows] = await pool.query(
      'SELECT * FROM tables_restaurant WHERE numero = ?', [numero]
    );
    return rows[0];
  }

  static async create(data) {
    const { numero, nom, capacite } = data;
    const [result] = await pool.query(
      'INSERT INTO tables_restaurant (numero, nom, capacite) VALUES (?, ?, ?)',
      [numero, nom || null, capacite || 4]
    );
    return result.insertId;
  }

  static async update(id, data) {
    const { numero, nom, capacite, statut } = data;
    const [result] = await pool.query(
      'UPDATE tables_restaurant SET numero = ?, nom = ?, capacite = ?, statut = ? WHERE id = ?',
      [numero, nom || null, capacite || 4, statut || 'libre', id]
    );
    return result.affectedRows;
  }

  static async updateQrCode(id, qr_code_path) {
    await pool.query(
      'UPDATE tables_restaurant SET qr_code_path = ? WHERE id = ?',
      [qr_code_path, id]
    );
  }

  static async delete(id) {
    const [result] = await pool.query(
      'DELETE FROM tables_restaurant WHERE id = ?', [id]
    );
    return result.affectedRows;
  }
}

module.exports = Table;