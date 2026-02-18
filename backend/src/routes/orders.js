const express = require('express');
const router = express.Router();
const {
  getAllCommandes, getCommandeById, getCommandesByTable,
  createCommande, updateStatut, deleteCommande
} = require('../controllers/orderController');

router.get('/', getAllCommandes);
router.get('/:id', getCommandeById);
router.get('/table/:table_id', getCommandesByTable);
router.post('/', createCommande);
router.patch('/:id/statut', updateStatut);
router.delete('/:id', deleteCommande);

module.exports = router;