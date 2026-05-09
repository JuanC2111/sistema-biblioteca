// backend/src/server.js
const app = require('./app');  // ← punto SIMPLE, no dos puntos
require('dotenv').config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});