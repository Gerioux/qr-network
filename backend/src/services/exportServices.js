const { pool } = require('../config/database');

const getDataForExport = async (periode) => {
  const [recettes] = await pool.query(`
    SELECT
      DATE(created_at) AS date,
      COUNT(*) AS nombre_commandes,
      SUM(total) AS recette,
      AVG(total) AS panier_moyen
    FROM commandes
    WHERE statut = 'payee'
    GROUP BY DATE(created_at)
    ORDER BY date DESC
  `);

  const [plats] = await pool.query(`
    SELECT p.nom, c.nom AS categorie,
           SUM(ci.quantite) AS total_commande,
           SUM(ci.sous_total) AS chiffre_affaires
    FROM commande_items ci
    LEFT JOIN plats p ON ci.plat_id = p.id
    LEFT JOIN categories c ON p.categorie_id = c.id
    LEFT JOIN commandes co ON ci.commande_id = co.id
    WHERE co.statut != 'annulee'
    GROUP BY p.id
    ORDER BY total_commande DESC
  `);

  const [[totaux]] = await pool.query(`
    SELECT
      COUNT(*) AS total_commandes,
      SUM(CASE WHEN statut = 'payee' THEN total ELSE 0 END) AS recette_totale,
      AVG(CASE WHEN statut = 'payee' THEN total END) AS panier_moyen
    FROM commandes
  `);

  return { recettes, plats, totaux };
};

module.exports = { getDataForExport };