const { pool } = require('../config/database');

const getRecettes = async (req, res) => {
  try {
    const { periode } = req.params;

    let groupBy, selectDate, having = '';

    switch (periode) {
      case 'jour':
        selectDate = 'DATE(created_at) AS date';
        groupBy = 'DATE(created_at)';
        having = 'HAVING date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)';
        break;
      case 'semaine':
        selectDate = 'YEARWEEK(created_at, 1) AS date, MIN(DATE(created_at)) AS debut_semaine';
        groupBy = 'YEARWEEK(created_at, 1)';
        having = 'HAVING date >= YEARWEEK(DATE_SUB(CURDATE(), INTERVAL 12 WEEK), 1)';
        break;
      case 'mois':
        selectDate = 'DATE_FORMAT(created_at, "%Y-%m") AS date';
        groupBy = 'DATE_FORMAT(created_at, "%Y-%m")';
        having = 'HAVING date >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 12 MONTH), "%Y-%m")';
        break;
      case 'annee':
        selectDate = 'YEAR(created_at) AS date';
        groupBy = 'YEAR(created_at)';
        break;
      default:
        return res.status(400).json({ success: false, message: 'Periode invalide. Utilisez: jour, semaine, mois, annee' });
    }

    const [rows] = await pool.query(`
      SELECT ${selectDate},
             COUNT(*) AS nombre_commandes,
             SUM(total) AS recette,
             AVG(total) AS panier_moyen
      FROM commandes
      WHERE statut = 'payee'
      GROUP BY ${groupBy}
      ${having}
      ORDER BY date ASC
    `);

    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPlatsPopulaires = async (req, res) => {
  try {
    const limite = parseInt(req.query.limite) || 10;

    const [plusCommandes] = await pool.query(`
      SELECT p.id, p.nom, p.prix, p.photo_path,
             c.nom AS categorie,
             SUM(ci.quantite) AS total_commande,
             SUM(ci.sous_total) AS chiffre_affaires
      FROM commande_items ci
      LEFT JOIN plats p ON ci.plat_id = p.id
      LEFT JOIN categories c ON p.categorie_id = c.id
      LEFT JOIN commandes co ON ci.commande_id = co.id
      WHERE co.statut != 'annulee'
      GROUP BY p.id
      ORDER BY total_commande DESC
      LIMIT ?
    `, [limite]);

    const [moinsCommandes] = await pool.query(`
      SELECT p.id, p.nom, p.prix, p.photo_path,
             c.nom AS categorie,
             COALESCE(SUM(ci.quantite), 0) AS total_commande,
             COALESCE(SUM(ci.sous_total), 0) AS chiffre_affaires
      FROM plats p
      LEFT JOIN categories c ON p.categorie_id = c.id
      LEFT JOIN commande_items ci ON ci.plat_id = p.id
      LEFT JOIN commandes co ON ci.commande_id = co.id AND co.statut != 'annulee'
      GROUP BY p.id
      ORDER BY total_commande ASC
      LIMIT ?
    `, [limite]);

    res.json({
      success: true,
      data: {
        plus_commandes: plusCommandes,
        moins_commandes: moinsCommandes
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getHeuresPointe = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        HOUR(created_at) AS heure,
        COUNT(*) AS nombre_commandes,
        SUM(total) AS recette_heure
      FROM commandes
      WHERE statut != 'annulee'
      GROUP BY HOUR(created_at)
      ORDER BY heure ASC
    `);

    const heures = Array.from({ length: 24 }, (_, i) => {
      const found = rows.find(r => r.heure === i);
      return {
        heure: `${String(i).padStart(2, '0')}h`,
        nombre_commandes: found ? found.nombre_commandes : 0,
        recette_heure: found ? found.recette_heure : 0
      };
    });

    res.json({ success: true, data: heures });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getResume = async (req, res) => {
  try {
    const [[totaux]] = await pool.query(`
      SELECT
        COUNT(*) AS total_commandes,
        SUM(CASE WHEN statut = 'payee' THEN total ELSE 0 END) AS recette_totale,
        SUM(CASE WHEN statut = 'en_attente' THEN 1 ELSE 0 END) AS commandes_en_attente,
        SUM(CASE WHEN statut = 'en_preparation' THEN 1 ELSE 0 END) AS commandes_en_preparation,
        AVG(CASE WHEN statut = 'payee' THEN total END) AS panier_moyen
      FROM commandes
    `);

    const [[aujourdhui]] = await pool.query(`
      SELECT
        COUNT(*) AS commandes_aujourd_hui,
        COALESCE(SUM(CASE WHEN statut = 'payee' THEN total ELSE 0 END), 0) AS recette_aujourd_hui
      FROM commandes
      WHERE DATE(created_at) = CURDATE()
    `);

    const [[clients]] = await pool.query(`
      SELECT COUNT(*) AS total_clients FROM clients
    `);

    res.json({
      success: true,
      data: { ...totaux, ...aujourdhui, ...clients }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getRecettes, getPlatsPopulaires, getHeuresPointe, getResume };