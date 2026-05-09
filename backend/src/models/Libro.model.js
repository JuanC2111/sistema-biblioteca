// backend/src/models/Libro.model.js
const BaseModel = require('./BaseModel');
const pool      = require('../../config/db');

class LibroModel extends BaseModel {
    constructor() {
    super('libros');  // Herencia — llama al constructor del padre
    }

  // Consulta enriquecida con JOIN
    async findAllConDetalles() {
    const [rows] = await pool.execute(`
        SELECT l.*, a.nombre AS autor, c.nombre AS categoria
        FROM libros l
        JOIN autores    a ON l.autor_id     = a.id
        JOIN categorias c ON l.categoria_id = c.id
        WHERE l.activo = 1
        ORDER BY l.titulo ASC
    `);
    return rows;
    }

    async findByISBN(isbn) {
    const [rows] = await pool.execute(
      'SELECT * FROM libros WHERE isbn = ? AND activo = 1',
        [isbn]
    );
    return rows[0] || null;
    }

    async buscar(termino) {
    const [rows] = await pool.execute(`
        SELECT l.*, a.nombre AS autor, c.nombre AS categoria
        FROM libros l
        JOIN autores    a ON l.autor_id     = a.id
        JOIN categorias c ON l.categoria_id = c.id
        WHERE l.activo = 1
            AND (l.titulo LIKE ? OR a.nombre LIKE ? OR l.isbn LIKE ?)
        ORDER BY l.titulo ASC
    `, [`%${termino}%`, `%${termino}%`, `%${termino}%`]);
    return rows;
    }
}

module.exports = new LibroModel();