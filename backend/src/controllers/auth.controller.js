// backend/src/controllers/auth.controller.js
const bcrypt       = require('bcryptjs');
const jwt          = require('jsonwebtoken');
const UsuarioModel = require('../models/Usuario.model');
require('dotenv').config();

class AuthController {
    async registro(req, res) {
    try {
        const { nombre, email, password, rol_id } = req.body;

        const existe = await UsuarioModel.findByEmail(email);
        if (existe) return res.status(400).json({ ok: false, mensaje: 'El email ya está registrado' });

      // SEGURIDAD: hash bcrypt con salt 12
        const hash = await bcrypt.hash(password, 12);

        const id = await UsuarioModel.create({
        nombre,
        email,
        password: hash,
        rol_id: rol_id || 3,
        });

        res.status(201).json({ ok: true, mensaje: 'Usuario registrado correctamente', id });
    } catch (e) {
        res.status(500).json({ ok: false, mensaje: e.message });
    }
    }

    async login(req, res) {
    try {
        const { email, password } = req.body;

        const usuario = await UsuarioModel.findByEmail(email);
        if (!usuario) return res.status(401).json({ ok: false, mensaje: 'Credenciales inválidas' });

      // SEGURIDAD: comparar con bcrypt, nunca texto plano
        const valido = await bcrypt.compare(password, usuario.password);
        if (!valido) return res.status(401).json({ ok: false, mensaje: 'Credenciales inválidas' });

      // Generar JWT
        const token = jwt.sign(
        { id: usuario.id, email: usuario.email, rol: usuario.rol },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.json({
        ok: true,
        token,
        usuario: {
            id:     usuario.id,
            nombre: usuario.nombre,
            email:  usuario.email,
            rol:    usuario.rol,
        },
        });
    } catch (e) {
        res.status(500).json({ ok: false, mensaje: e.message });
    }
    }
}

module.exports = new AuthController();