const { pool } = require('../config/database');

class Order {
  static async findAll() {
    const [rows] = await pool.query(`
      SELECT c.*, t.numero AS table_numero, t.nom AS table_nom,
             cl.nom AS client_nom, cl.prenom AS client_prenom
      FROM commandes c
      LEFT JOIN tables_restaurant t ON c.table_id = t.id
      LEFT JOIN clients cl ON c.client_id = cl.id
      ORDER BY c.created_at DESC
    `);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(`
      SELECT c.*, t.numero AS table_numero, t.nom AS table_nom,
             cl.nom AS client_nom, cl.prenom AS client_prenom
      FROM commandes c
      LEFT JOIN tables_restaurant t ON c.table_id = t.id
      LEFT JOIN clients cl ON c.client_id = cl.id
      WHERE c.id = ?
    `, [id]);
    return rows[0];
  }

  static async findByTable(table_id) {
    const [rows] = await pool.query(`
      SELECT c.*, t.numero AS table_numero, t.nom AS table_nom
      FROM commandes c
      LEFT JOIN tables_restaurant t ON c.table_id = t.id
      WHERE c.table_id = ? AND c.statut NOT IN ('payee', 'annulee')
      ORDER BY c.created_at DESC
    `, [table_id]);
    return rows;
  }

  static async getItems(commande_id) {
    const [rows] = await pool.query(`
      SELECT ci.*, p.nom AS plat_nom, p.photo_path
      FROM commande_items ci
      LEFT JOIN plats p ON ci.plat_id = p.id
      WHERE ci.commande_id = ?
    `, [commande_id]);
    return rows;
  }

  static async create(table_id, client_id) {
    const [result] = await pool.query(
      'INSERT INTO commandes (table_id, client_id) VALUES (?, ?)',
      [table_id, client_id || null]
    );
    return result.insertId;
  }

  static async addItem(commande_id, plat_id, quantite, prix_unitaire, notes) {
    const sous_total = quantite * prix_unitaire;
    const [result] = await pool.query(
      'INSERT INTO commande_items (commande_id, plat_id, quantite, prix_unitaire, sous_total, notes) VALUES (?, ?, ?, ?, ?, ?)',
      [commande_id, plat_id, quantite, prix_unitaire, sous_total, notes || null]
    );
    return result.insertId;
  }

  static async recalculerTotal(commande_id) {
    await pool.query(`
      UPDATE commandes SET total = (
        SELECT COALESCE(SUM(sous_total), 0)
        FROM commande_items
        WHERE commande_id = ?
      ) WHERE id = ?
    `, [commande_id, commande_id]);
  }

  static async updateStatut(id, statut) {
    const [result] = await pool.query(
      'UPDATE commandes SET statut = ? WHERE id = ?',
      [statut, id]
    );
    return result.affectedRows;
  }

  static async delete(id) {
    const [result] = await pool.query(
      'DELETE FROM commandes WHERE id = ?', [id]
    );
    return result.affectedRows;
  }
}

module.exports = Order;