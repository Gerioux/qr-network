const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnection } = require('./src/config/database');
const tablesRouter = require('./src/routes/tables');
const menuRouter = require('./src/routes/menu');
const ordersRouter = require('./src/routes/orders');
const statsRouter = require('./src/routes/stats');
const exportRouter = require('./src/routes/export');


const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/tables', tablesRouter);
app.use('/api/menu', menuRouter);
app.use('/api/commandes', ordersRouter);
app.use('/api/stats', statsRouter);
app.use('/api/export', exportRouter);

app.get('/', (req, res) => {
  res.json({ message: 'QR Network API en ligne' });
});

const start = async () => {
  await testConnection();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur demarre sur le port ${PORT}`);
    console.log(`Accessible sur http://qrnetwork.local:${PORT}`);
  });
};

start();