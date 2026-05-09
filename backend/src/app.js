// backend/src/app.js
const express    = require('express');
const cors       = require('cors');
const path       = require('path');
require('dotenv').config();

// Importar rutas
const authRoutes     = require('./routes/auth.routes');
const libroRoutes    = require('./routes/libro.routes');
const usuarioRoutes  = require('./routes/usuario.routes');
const prestamoRoutes = require('./routes/prestamo.routes');

const app = express();

// ── Middlewares globales ──────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir frontend estático
app.use(express.static(path.join(__dirname, '../../frontend')));

// ── Rutas API ─────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/libros',    libroRoutes);
app.use('/api/usuarios',  usuarioRoutes);
app.use('/api/prestamos', prestamoRoutes);

// ── Ruta 404 ──────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada' });
});

// ── Manejador global de errores ───────────────
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
});

module.exports = app;