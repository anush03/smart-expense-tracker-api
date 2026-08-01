const express = require('express');
const expenseRoutes = require('./routes/expenseRoutes');
const errorHandler = require('./middleware/errorHandler');
const { API_PREFIX } = require('./config/constants');

const app = express();

app.use(express.json());

app.use(`${API_PREFIX}/expenses`, expenseRoutes);

app.use(errorHandler);

module.exports = app;
