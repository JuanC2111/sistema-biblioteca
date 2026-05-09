// backend/src/services/prestamo.service.js
const PrestamoModel = require('../models/Prestamo.model');
const LibroModel    = require('../models/Libro.model');
const pool          = require('../../config/db');

class PrestamoService {
    async obtenerTodos() {
    return await PrestamoModel.findAllConDetalles();
    }

    async obtenerActivos() {
    return await PrestamoModel.findActivos();
    }

    async crear(datos) {
    // Verificar stock disponible
    const libro = await LibroModel.findById(datos.libro_id);
    if (!libro)            throw new Error('Libro no encontrado');
    if (libro.stock_disp < 1) throw new Error('No hay stock disponible para este libro');

    // Verificar que el usuario no tenga el mismo libro prestado
    const [activos] = await pool.execute(
        `SELECT id FROM prestamos
        WHERE libro_id = ? AND usuario_id = ? AND estado = 'activo'`,
        [datos.libro_id, datos.usuario_id]
    );
    if (activos.length > 0)
        throw new Error('El usuario ya tiene este libro prestado');

    const id = await PrestamoModel.create(datos);
    return await PrestamoModel.findById(id);
    }

    async devolver(id) {
    const afectados = await PrestamoModel.devolver(id);
    if (!afectados) throw new Error('Préstamo no encontrado o ya fue devuelto');
    return { mensaje: 'Libro devuelto correctamente' };
    }
}

module.exports = new PrestamoService();