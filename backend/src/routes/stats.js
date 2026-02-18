const express = require('express');
const router = express.Router();
const {
  getRecettes, getPlatsPopulaires, getHeuresPointe, getResume
} = require('../controllers/statsController');

router.get('/resume', getResume);
router.get('/recettes/:periode', getRecettes);
router.get('/plats-populaires', getPlatsPopulaires);
router.get('/heures-pointe', getHeuresPointe);

module.exports = router;