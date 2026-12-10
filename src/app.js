const express = require('express');
const Routes = require('./routes/orchestrator.routes');

const app = express();

// Middleware para interpretar peticiones JSON
app.use(express.json());

// Registrar rutas
app.use('/', Routes);

module.exports = app;