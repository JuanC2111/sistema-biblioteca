// backend/src/controllers/prestamo.controller.js
const PrestamoService = require('../services/prestamo.service');

class PrestamoController {
    async getAll(req, res) {
    try {
        const prestamos = await PrestamoService.obtenerTodos();
        res.json({ ok: true, data: prestamos });
    } catch (e) {
        res.status(500).json({ ok: false, mensaje: e.message });
    }
    }

    async getActivos(req, res) {
    try {
        const prestamos = await PrestamoService.obtenerActivos();
        res.json({ ok: true, data: prestamos });
    } catch (e) {
        res.status(500).json({ ok: false, mensaje: e.message });
    }
    }

    async create(req, res) {
    try {
        const prestamo = await PrestamoService.crear(req.body);
        res.status(201).json({ ok: true, data: prestamo });
    } catch (e) {
        res.status(400).json({ ok: false, mensaje: e.message });
    }
    }

    async devolver(req, res) {
    try {
        const resultado = await PrestamoService.devolver(req.params.id);
        res.json({ ok: true, ...resultado });
    } catch (e) {
        res.status(400).json({ ok: false, mensaje: e.message });
    }
    }
}

module.exports = new PrestamoController();