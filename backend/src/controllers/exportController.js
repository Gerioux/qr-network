const ExcelJS = require('exceljs');
const { getDataForExport } = require('../services/exportService');

const exportExcel = async (req, res) => {
  try {
    const { recettes, plats, totaux } = await getDataForExport();
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'QR Network';
    workbook.created = new Date();

    const sheetRecettes = workbook.addWorksheet('Recettes');
    sheetRecettes.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Nombre de commandes', key: 'nombre_commandes', width: 22 },
      { header: 'Recette (Ar)', key: 'recette', width: 18 },
      { header: 'Panier moyen (Ar)', key: 'panier_moyen', width: 20 }
    ];

    sheetRecettes.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheetRecettes.getRow(1).fill = {
      type: 'pattern', pattern: 'solid',
      fgColor: { argb: 'FF1A1A2E' }
    };

    recettes.forEach(r => {
      sheetRecettes.addRow({
        date: new Date(r.date).toLocaleDateString('fr-FR'),
        nombre_commandes: r.nombre_commandes,
        recette: Number(r.recette),
        panier_moyen: Number(r.panier_moyen).toFixed(0)
      });
    });

    const sheetResume = workbook.addWorksheet('Resume');
    sheetResume.columns = [
      { header: 'Indicateur', key: 'indicateur', width: 30 },
      { header: 'Valeur', key: 'valeur', width: 20 }
    ];
    sheetResume.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheetResume.getRow(1).fill = {
      type: 'pattern', pattern: 'solid',
      fgColor: { argb: 'FFE94560' }
    };
    sheetResume.addRow({ indicateur: 'Total commandes', valeur: totaux.total_commandes });
    sheetResume.addRow({ indicateur: 'Recette totale (Ar)', valeur: Number(totaux.recette_totale) });
    sheetResume.addRow({ indicateur: 'Panier moyen (Ar)', valeur: Number(totaux.panier_moyen).toFixed(0) });

    const sheetPlats = workbook.addWorksheet('Plats populaires');
    sheetPlats.columns = [
      { header: 'Plat', key: 'nom', width: 25 },
      { header: 'Categorie', key: 'categorie', width: 20 },
      { header: 'Fois commande', key: 'total_commande', width: 18 },
      { header: 'Chiffre affaires (Ar)', key: 'chiffre_affaires', width: 22 }
    ];
    sheetPlats.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheetPlats.getRow(1).fill = {
      type: 'pattern', pattern: 'solid',
      fgColor: { argb: 'FF1A1A2E' }
    };
    plats.forEach(p => sheetPlats.addRow(p));

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=qr-network-statistiques.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const exportPDF = async (req, res) => {
  try {
    const { recettes, plats, totaux } = await getDataForExport();
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margin: 40, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=qr-network-statistiques.pdf');
    doc.pipe(res);

    doc.fontSize(22).fillColor('#1a1a2e').text('QR Network', { align: 'center' });
    doc.fontSize(14).fillColor('#e94560').text('Rapport de statistiques', { align: 'center' });
    doc.fontSize(10).fillColor('#888').text(`Genere le ${new Date().toLocaleDateString('fr-FR')}`, { align: 'center' });
    doc.moveDown(1.5);

    doc.fontSize(13).fillColor('#1a1a2e').text('Resume general', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11).fillColor('#333');
    doc.text(`Total commandes : ${totaux.total_commandes}`);
    doc.text(`Recette totale : ${Number(totaux.recette_totale).toLocaleString('fr-FR')} Ar`);
    doc.text(`Panier moyen : ${Number(totaux.panier_moyen).toFixed(0)} Ar`);
    doc.moveDown(1.5);

    doc.fontSize(13).fillColor('#1a1a2e').text('Recettes par jour', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#333');
    recettes.slice(0, 15).forEach(r => {
      doc.text(
        `${new Date(r.date).toLocaleDateString('fr-FR')}  -  ${r.nombre_commandes} commandes  -  ${Number(r.recette).toLocaleString('fr-FR')} Ar`
      );
    });
    doc.moveDown(1.5);

    doc.fontSize(13).fillColor('#1a1a2e').text('Plats les plus commandes', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#333');
    plats.slice(0, 10).forEach((p, i) => {
      doc.text(`${i + 1}. ${p.nom} (${p.categorie}) - ${p.total_commande} fois - ${Number(p.chiffre_affaires).toLocaleString('fr-FR')} Ar`);
    });

    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { exportExcel, exportPDF };