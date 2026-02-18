const express = require('express');
const router = express.Router();
const { exportExcel, exportPDF } = require('../controllers/exportController');

router.get('/excel', exportExcel);
router.get('/pdf', exportPDF);

module.exports = router;