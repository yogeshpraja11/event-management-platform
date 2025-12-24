// src/app.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');

const app = express();

app.use(cors());
app.use(bodyParser.json());

app.use('/auth', authRoutes); // Requirement says POST /register, /login. Usually separate, or root. Let's map to root or specific. User guide implied /register directly maybe? 
// User requirement: POST /register, POST /login. So they want it at root level likely or via a common prefix.
// Ideally /register and /login are typically /auth/register but requirement says POST /register explicitly.
// I will mount them at / but via router, or modify routes file.
// Let's modify routes mounting to satisfy specific paths.

app.post('/register', require('./controllers/authController').register);
app.post('/login', require('./controllers/authController').login);

app.use('/events', eventRoutes);

module.exports = app;
