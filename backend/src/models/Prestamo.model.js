// backend/src/models/Prestamo.model.js
const BaseModel = require('./BaseModel');
const pool      = require('../../config/db');

class PrestamoModel extends BaseModel {
    constructor() {
    super('prestamos');
    }

    async findAllConDetalles() {
    const [rows] = await pool.execute(`
        SELECT p.*,
                l.titulo AS libro, l.isbn,
                u.nombre AS usuario, u.email
        FROM prestamos p
        JOIN libros   l ON p.libro_id   = l.id
        JOIN usuarios u ON p.usuario_id = u.id
        ORDER BY p.creado_en DESC
    `);
    return rows;
    }

    async findActivos() {
    const [rows] = await pool.execute(`
        SELECT p.*,
                l.titulo AS libro,
                u.nombre AS usuario
        FROM prestamos p
        JOIN libros   l ON p.libro_id   = l.id
        JOIN usuarios u ON p.usuario_id = u.id
        WHERE p.estado = 'activo'
        ORDER BY p.fecha_devolucion ASC
    `);
    return rows;
    }

    async devolver(id) {
    const [result] = await pool.execute(
        `UPDATE prestamos
        SET estado = 'devuelto', fecha_retorno = CURRENT_DATE
        WHERE id = ? AND estado = 'activo'`,
        [id]
    );
    return result.affectedRows;
    }
}

module.exports = new PrestamoModel();