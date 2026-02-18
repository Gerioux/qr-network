const express = require('express');
const router = express.Router();
const upload = require('../middlewares/uploadMiddleware');
const {
  getAllCategories, createCategorie, updateCategorie, deleteCategorie,
  getMenuComplet, getAllPlats, createPlat, updatePlat, toggleDisponibilite, deletePlat
} = require('../controllers/menuController');

router.get('/categories', getAllCategories);
router.post('/categories', createCategorie);
router.put('/categories/:id', updateCategorie);
router.delete('/categories/:id', deleteCategorie);

router.get('/', getMenuComplet);
router.get('/plats', getAllPlats);
router.post('/plats', upload.single('photo'), createPlat);
router.put('/plats/:id', upload.single('photo'), updatePlat);
router.patch('/plats/:id/disponibilite', toggleDisponibilite);
router.delete('/plats/:id', deletePlat);

module.exports = router;