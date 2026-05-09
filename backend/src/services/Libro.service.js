// backend/src/services/libro.service.js
const LibroModel = require('../models/Libro.model');

// SOLID: SRP — este servicio solo maneja lógica de libros
class LibroService {
    async obtenerTodos() {
    return await LibroModel.findAllConDetalles();
    }

    async obtenerPorId(id) {
    const libro = await LibroModel.findById(id);
    if (!libro) throw new Error('Libro no encontrado');
    return libro;
    }

    async buscar(termino) {
    if (!termino || termino.trim().length < 2)
        throw new Error('El término de búsqueda debe tener al menos 2 caracteres');
    return await LibroModel.buscar(termino.trim());
    }

    async crear(datos) {
    const existe = await LibroModel.findByISBN(datos.isbn);
    if (existe) throw new Error('Ya existe un libro con ese ISBN');
    const id = await LibroModel.create(datos);
    return await LibroModel.findById(id);
    }

    async actualizar(id, datos) {
    await this.obtenerPorId(id); // Lanza error si no existe
    await LibroModel.update(id, datos);
    return await LibroModel.findById(id);
    }

    async eliminar(id) {
    await this.obtenerPorId(id);
    return await LibroModel.softDelete(id);
    }
}

module.exports = new LibroService();