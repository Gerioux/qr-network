const { pool } = require('../config/database');

class Menu {
  static async findAll() {
    const [rows] = await pool.query(`
      SELECT p.*, c.nom AS categorie_nom
      FROM plats p
      LEFT JOIN categories c ON p.categorie_id = c.id
      ORDER BY c.ordre ASC, p.ordre ASC, p.nom ASC
    `);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(`
      SELECT p.*, c.nom AS categorie_nom
      FROM plats p
      LEFT JOIN categories c ON p.categorie_id = c.id
      WHERE p.id = ?
    `, [id]);
    return rows[0];
  }

  static async findByCategorie(categorie_id) {
    const [rows] = await pool.query(
      'SELECT * FROM plats WHERE categorie_id = ? ORDER BY ordre ASC, nom ASC',
      [categorie_id]
    );
    return rows;
  }

  static async findMenuComplet() {
    const [rows] = await pool.query(`
      SELECT 
        c.id AS categorie_id,
        c.nom AS categorie_nom,
        c.description AS categorie_description,
        p.id AS plat_id,
        p.nom AS plat_nom,
        p.description AS plat_description,
        p.ingredients,
        p.prix,
        p.photo_path,
        p.disponible
      FROM categories c
      LEFT JOIN plats p ON p.categorie_id = c.id
      WHERE c.active = TRUE
      ORDER BY c.ordre ASC, p.ordre ASC
    `);
    return rows;
  }

  static async create(data) {
    const { categorie_id, nom, description, ingredients, prix, ordre } = data;
    const [result] = await pool.query(
      'INSERT INTO plats (categorie_id, nom, description, ingredients, prix, ordre) VALUES (?, ?, ?, ?, ?, ?)',
      [categorie_id, nom, description || null, ingredients || null, prix, ordre || 0]
    );
    return result.insertId;
  }

  static async update(id, data) {
    const { categorie_id, nom, description, ingredients, prix, disponible, ordre } = data;
    const [result] = await pool.query(
      'UPDATE plats SET categorie_id = ?, nom = ?, description = ?, ingredients = ?, prix = ?, disponible = ?, ordre = ? WHERE id = ?',
      [categorie_id, nom, description || null, ingredients || null, prix, disponible !== undefined ? disponible : true, ordre || 0, id]
    );
    return result.affectedRows;
  }

  static async updatePhoto(id, photo_path) {
    await pool.query(
      'UPDATE plats SET photo_path = ? WHERE id = ?',
      [photo_path, id]
    );
  }

  static async toggleDisponibilite(id) {
    await pool.query(
      'UPDATE plats SET disponible = NOT disponible WHERE id = ?', [id]
    );
  }

  static async delete(id) {
    const [result] = await pool.query(
      'DELETE FROM plats WHERE id = ?', [id]
    );
    return result.affectedRows;
  }
}

module.exports = Menu;