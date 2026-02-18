const Table = require('../models/Table');
const { generateQRCode } = require('../services/qrService');

const getAllTables = async (req, res) => {
  try {
    const tables = await Table.findAll();
    res.json({ success: true, data: tables });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTableById = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ success: false, message: 'Table non trouvee' });
    }
    res.json({ success: true, data: table });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createTable = async (req, res) => {
  try {
    const { numero, nom, capacite } = req.body;
    if (!numero) {
      return res.status(400).json({ success: false, message: 'Le numero de table est obligatoire' });
    }

    const existing = await Table.findByNumero(numero);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Ce numero de table existe deja' });
    }

    const id = await Table.create({ numero, nom, capacite });
    const qrPath = await generateQRCode(id, numero);
    await Table.updateQrCode(id, qrPath);

    const table = await Table.findById(id);
    res.status(201).json({ success: true, data: table });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateTable = async (req, res) => {
  try {
    const affected = await Table.update(req.params.id, req.body);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Table non trouvee' });
    }
    const table = await Table.findById(req.params.id);
    res.json({ success: true, data: table });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteTable = async (req, res) => {
  try {
    const affected = await Table.delete(req.params.id);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'Table non trouvee' });
    }
    res.json({ success: true, message: 'Table supprimee avec succes' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAllTables, getTableById, createTable, updateTable, deleteTable };