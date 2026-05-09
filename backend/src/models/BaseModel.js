// backend/src/models/BaseModel.js
const pool = require('../../config/db');

// Clase base que todas las entidades heredan
// Principio SOLID: Open/Closed — abierta para extensión, cerrada para modificación
class BaseModel {
    constructor(tabla) {
    this.tabla = tabla;
    this.pool  = pool;
    }

    async findAll(condiciones = '', params = []) {
    const sql = `SELECT * FROM ${this.tabla} WHERE activo = 1 ${condiciones}`;
    const [rows] = await this.pool.execute(sql, params);
    return rows;
    }

    async findById(id) {
    const [rows] = await this.pool.execute(
      `SELECT * FROM ${this.tabla} WHERE id = ? AND activo = 1`,
        [id]
    );
    return rows[0] || null;
    }

    async create(datos) {
    const campos  = Object.keys(datos).join(', ');
    const valores = Object.keys(datos).map(() => '?').join(', ');
    const [result] = await this.pool.execute(
        `INSERT INTO ${this.tabla} (${campos}) VALUES (${valores})`,
        Object.values(datos)
    );
    return result.insertId;
    }

    async update(id, datos) {
    const set = Object.keys(datos).map(k => `${k} = ?`).join(', ');
    const [result] = await this.pool.execute(
        `UPDATE ${this.tabla} SET ${set} WHERE id = ?`,
        [...Object.values(datos), id]
    );
    return result.affectedRows;
    }

    async softDelete(id) {
    const [result] = await this.pool.execute(
        `UPDATE ${this.tabla} SET activo = 0 WHERE id = ?`,
        [id]
    );
    return result.affectedRows;
    }
}

module.exports = BaseModel;