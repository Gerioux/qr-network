const Category = require('../models/Category');
const Menu = require('../models/Menu');
const fs = require('fs');
const path = require('path');

// --- CATEGORIES ---

const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.findAll();
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createCategorie = async (req, res) => {
  try {
    const { nom, description, ordre } = req.body;
    if (!nom) {
      return res.status(400).json({ success: false, message: 'Le nom est obligatoire' });
    }
    const id = await Category.create({ nom, description, ordre });
    const categorie = await Category.findById(id);
    res.status(201).json({ success: true, data: categorie });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateCategorie = async (req, res) => {
  try {
    const affected = await Category.update(req.params.id, req.body);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Categorie non trouvee' });
    }
    const categorie = await Category.findById(req.params.id);
    res.json({ success: true, data: categorie });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteCategorie = async (req, res) => {
  try {
    const affected = await Category.delete(req.params.id);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Categorie non trouvee' });
    }
    res.json({ success: true, message: 'Categorie supprimee avec succes' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- PLATS ---

const getMenuComplet = async (req, res) => {
  try {
    const rows = await Menu.findMenuComplet();
    const menu = {};
    rows.forEach(row => {
      if (!menu[row.categorie_id]) {
        menu[row.categorie_id] = {
          id: row.categorie_id,
          nom: row.categorie_nom,
          description: row.categorie_description,
          plats: []
        };
      }
      if (row.plat_id) {
        menu[row.categorie_id].plats.push({
          id: row.plat_id,
          nom: row.plat_nom,
          description: row.plat_description,
          ingredients: row.ingredients,
          prix: row.prix,
          photo_path: row.photo_path,
          disponible: row.disponible
        });
      }
    });
    res.json({ success: true, data: Object.values(menu) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllPlats = async (req, res) => {
  try {
    const plats = await Menu.findAll();
    res.json({ success: true, data: plats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createPlat = async (req, res) => {
  try {
    const { categorie_id, nom, prix, description, ingredients, ordre } = req.body;
    if (!categorie_id || !nom || !prix) {
      return res.status(400).json({ success: false, message: 'categorie_id, nom et prix sont obligatoires' });
    }
    const id = await Menu.create({ categorie_id, nom, description, ingredients, prix, ordre });
    if (req.file) {
      await Menu.updatePhoto(id, `uploads/dishes/${req.file.filename}`);
    }
    const plat = await Menu.findById(id);
    res.status(201).json({ success: true, data: plat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updatePlat = async (req, res) => {
  try {
    const affected = await Menu.update(req.params.id, req.body);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Plat non trouve' });
    }
    if (req.file) {
      await Menu.updatePhoto(req.params.id, `uploads/dishes/${req.file.filename}`);
    }
    const plat = await Menu.findById(req.params.id);
    res.json({ success: true, data: plat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const toggleDisponibilite = async (req, res) => {
  try {
    await Menu.toggleDisponibilite(req.params.id);
    const plat = await Menu.findById(req.params.id);
    res.json({ success: true, data: plat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deletePlat = async (req, res) => {
  try {
    const plat = await Menu.findById(req.params.id);
    if (!plat) {
      return res.status(404).json({ success: false, message: 'Plat non trouve' });
    }

    const [lignes] = await require('../config/database').pool.query(
      'SELECT COUNT(*) AS total FROM commande_items WHERE plat_id = ?',
      [req.params.id]
    );

    if (lignes[0].total > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer ce plat : il est present dans ${lignes[0].total} commande(s). Marquez-le comme indisponible a la place.`
      });
    }

    if (plat.photo_path) {
      const fullPath = require('path').join(__dirname, '../../', plat.photo_path);
      if (require('fs').existsSync(fullPath)) require('fs').unlinkSync(fullPath);
    }

    await Menu.delete(req.params.id);
    res.json({ success: true, message: 'Plat supprime avec succes' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllCategories, createCategorie, updateCategorie, deleteCategorie,
  getMenuComplet, getAllPlats, createPlat, updatePlat, toggleDisponibilite, deletePlat
};