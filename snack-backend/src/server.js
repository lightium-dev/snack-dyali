const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { apiReference } = require('@scalar/express-api-reference');

const sequelize = require('./config/database');
const Plat = require('./models/plat');
const platRoutes = require('./routes/platRoutes');
const openApiSpec = require('./openapi.json');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API Hamid Snack is running' });
});

app.use('/api/plats', platRoutes);
app.use('/docs', apiReference({ spec: { content: openApiSpec } }));

const PORT = process.env.PORT || 3000;
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');
    await sequelize.sync();
    console.log('Models synced');
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
}
startServer();