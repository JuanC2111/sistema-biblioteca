// backend/src/controllers/usuario.controller.js
const UsuarioModel = require('../models/Usuario.model');

class UsuarioController {
    async getAll(req, res) {
    try {
        const usuarios = await UsuarioModel.findAllConRol();
        res.json({ ok: true, data: usuarios });
    } catch (e) {
        res.status(500).json({ ok: false, mensaje: e.message });
    }
    }

    async getById(req, res) {
    try {
        const usuario = await UsuarioModel.findById(req.params.id);
        if (!usuario) return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado' });
        res.json({ ok: true, data: usuario });
    } catch (e) {
        res.status(500).json({ ok: false, mensaje: e.message });
    }
    }

    async update(req, res) {
    try {
        await UsuarioModel.update(req.params.id, req.body);
        res.json({ ok: true, mensaje: 'Usuario actualizado' });
    } catch (e) {
        res.status(500).json({ ok: false, mensaje: e.message });
    }
    }

    async delete(req, res) {
    try {
        await UsuarioModel.softDelete(req.params.id);
        res.json({ ok: true, mensaje: 'Usuario eliminado' });
    } catch (e) {
        res.status(500).json({ ok: false, mensaje: e.message });
    }
    }
}

module.exports = new UsuarioController();