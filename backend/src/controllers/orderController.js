const Order = require('../models/Order');
const Client = require('../models/Client');
const Menu = require('../models/Menu');

const getAllCommandes = async (req, res) => {
  try {
    const commandes = await Order.findAll();
    res.json({ success: true, data: commandes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCommandeById = async (req, res) => {
  try {
    const commande = await Order.findById(req.params.id);
    if (!commande) {
      return res.status(404).json({ success: false, message: 'Commande non trouvee' });
    }
    const items = await Order.getItems(commande.id);
    res.json({ success: true, data: { ...commande, items } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCommandesByTable = async (req, res) => {
  try {
    const commandes = await Order.findByTable(req.params.table_id);
    const result = await Promise.all(commandes.map(async (c) => {
      const items = await Order.getItems(c.id);
      return { ...c, items };
    }));
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createCommande = async (req, res) => {
  try {
    const { table_id, client_nom, client_prenom, items, notes } = req.body;

    if (!table_id || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'table_id et items sont obligatoires'
      });
    }

    const client_id = await Client.findOrCreate(client_nom, client_prenom);
    const commande_id = await Order.create(table_id, client_id);

    for (const item of items) {
      const plat = await Menu.findById(item.plat_id);
      if (!plat) {
        return res.status(404).json({
          success: false,
          message: `Plat avec l'id ${item.plat_id} non trouve`
        });
      }
      if (!plat.disponible) {
        return res.status(400).json({
          success: false,
          message: `Le plat "${plat.nom}" n'est plus disponible`
        });
      }
      await Order.addItem(commande_id, plat.id, item.quantite || 1, plat.prix, item.notes);
    }

    await Order.recalculerTotal(commande_id);

    if (client_id) {
      const commande = await Order.findById(commande_id);
      const points = Math.floor(commande.total / 1000);
      await Client.addPoints(client_id, points);
    }

    const commande = await Order.findById(commande_id);
    const commandeItems = await Order.getItems(commande_id);

    res.status(201).json({ success: true, data: { ...commande, items: commandeItems } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateStatut = async (req, res) => {
  try {
    const { statut } = req.body;
    const statuts = ['en_attente', 'en_preparation', 'servie', 'payee', 'annulee'];
    if (!statuts.includes(statut)) {
      return res.status(400).json({ success: false, message: 'Statut invalide' });
    }
    const affected = await Order.updateStatut(req.params.id, statut);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Commande non trouvee' });
    }
    const commande = await Order.findById(req.params.id);
    res.json({ success: true, data: commande });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteCommande = async (req, res) => {
  try {
    const affected = await Order.delete(req.params.id);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Commande non trouvee' });
    }
    res.json({ success: true, message: 'Commande supprimee avec succes' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllCommandes, getCommandeById, getCommandesByTable,
  createCommande, updateStatut, deleteCommande
};