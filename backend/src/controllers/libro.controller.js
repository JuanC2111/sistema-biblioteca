// backend/src/controllers/libro.controller.js
const LibroService = require('../services/libro.service');

class LibroController {
    async getAll(req, res) {
    try {
        const libros = await LibroService.obtenerTodos();
        res.json({ ok: true, data: libros });
    } catch (e) {
        res.status(500).json({ ok: false, mensaje: e.message });
    }
    }

    async getById(req, res) {
    try {
        const libro = await LibroService.obtenerPorId(req.params.id);
        res.json({ ok: true, data: libro });
    } catch (e) {
        res.status(404).json({ ok: false, mensaje: e.message });
    }
    }

    async buscar(req, res) {
    try {
        const libros = await LibroService.buscar(req.query.q);
        res.json({ ok: true, data: libros });
    } catch (e) {
        res.status(400).json({ ok: false, mensaje: e.message });
    }
    }

    async create(req, res) {
    try {
        const libro = await LibroService.crear(req.body);
        res.status(201).json({ ok: true, data: libro });
    } catch (e) {
        res.status(400).json({ ok: false, mensaje: e.message });
    }
    }

    async update(req, res) {
    try {
        const libro = await LibroService.actualizar(req.params.id, req.body);
        res.json({ ok: true, data: libro });
    } catch (e) {
        res.status(400).json({ ok: false, mensaje: e.message });
    }
    }

    async delete(req, res) {
    try {
        await LibroService.eliminar(req.params.id);
        res.json({ ok: true, mensaje: 'Libro eliminado correctamente' });
    } catch (e) {
        res.status(404).json({ ok: false, mensaje: e.message });
    }
    }
}

module.exports = new LibroController();