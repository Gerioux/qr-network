const express = require('express');
const router = express.Router();
const {
  getAllTables,
  getTableById,
  createTable,
  updateTable,
  deleteTable,
  regenerateAllQRCodes // ✅ AJOUTÉ
} = require('../controllers/tableController');


// ✅ Route spécifique EN PREMIER, avant toute route avec :id
router.post('/regenerate-qr', regenerateAllQRCodes);

router.get('/', getAllTables);
router.get('/:id', getTableById);
router.post('/', createTable);
router.put('/:id', updateTable);
router.delete('/:id', deleteTable);

module.exports = router;
