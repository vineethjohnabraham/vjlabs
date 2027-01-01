// Run Syriac for Kids on its own (for development):  node apps/syriac/server.js  → http://localhost:3100
// On the VJ Labs site it is mounted by the main server.js at /church/learn-syriac/ (part of the Church page).
const express = require('express');
const createSyriacApp = require('./app');

const PORT = process.env.SYRIAC_PORT || process.env.PORT || 3100;
const app = express();
app.use('/', createSyriacApp());
app.listen(PORT, () => console.log(`ܫܠܳܡܳܐ! Syriac for Kids running at http://localhost:${PORT}`));
