// backend/src/models/Usuario.model.js
const BaseModel = require('./BaseModel');
const pool      = require('../../config/db');

class UsuarioModel extends BaseModel {
    constructor() {
    super('usuarios');
    }

    async findByEmail(email) {
    const [rows] = await pool.execute(
        `SELECT u.*, r.nombre AS rol
        FROM usuarios u
        JOIN roles r ON u.rol_id = r.id
        WHERE u.email = ? AND u.activo = 1`,
        [email]
    );
    return rows[0] || null;
    }

    async findAllConRol() {
    const [rows] = await pool.execute(`
        SELECT u.id, u.nombre, u.email, r.nombre AS rol, u.activo, u.creado_en
        FROM usuarios u
        JOIN roles r ON u.rol_id = r.id
        WHERE u.activo = 1
        ORDER BY u.nombre ASC
    `);
    return rows;
    }
}

module.exports = new UsuarioModel();