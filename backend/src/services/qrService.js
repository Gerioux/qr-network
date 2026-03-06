const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

const generateQRCode = async (tableId, tableNumero) => {
  const uploadsDir = path.join(__dirname, '../../uploads/qrcodes');

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const fileName = `table_${tableNumero}.png`;
  const filePath = path.join(uploadsDir, fileName);

  // ✅ IP dynamique : change uniquement SERVER_IP dans le fichier .env
  const serverIp = process.env.SERVER_IP || '192.168.11.206';
  const url = `http://${serverIp}:3000/table/${tableId}`;

  await QRCode.toFile(filePath, url, {
    color: { dark: '#000000', light: '#ffffff' },
    width: 400,
    margin: 2
  });

  return `uploads/qrcodes/${fileName}`;
};

module.exports = { generateQRCode };
