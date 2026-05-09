// backend/src/middlewares/validacion.middleware.js
const { body, validationResult } = require('express-validator');

// Función reutilizable para manejar errores de validación
const manejarErrores = (req, res, next) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
    return res.status(400).json({ ok: false, errores: errores.array() });
    }
    next();
};

// SEGURIDAD OWASP: sanitizar y validar todas las entradas
const validarRegistro = [
    body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es requerido')
    .isLength({ max: 100 }).withMessage('Máximo 100 caracteres')
    .escape(), // Previene XSS
    body('email')
    .trim()
    .notEmpty().withMessage('El email es requerido')
    .isEmail().withMessage('Email inválido')
    .normalizeEmail(),
    body('password')
    .notEmpty().withMessage('La contraseña es requerida')
    .isLength({ min: 6 }).withMessage('Mínimo 6 caracteres'),
    manejarErrores,
];

const validarLogin = [
    body('email')
    .trim()
    .notEmpty().withMessage('El email es requerido')
    .isEmail().withMessage('Email inválido')
    .normalizeEmail(),
    body('password')
    .notEmpty().withMessage('La contraseña es requerida'),
    manejarErrores,
];

const validarLibro = [
    body('isbn')
    .trim()
    .notEmpty().withMessage('El ISBN es requerido')
    .isLength({ max: 20 }).withMessage('ISBN demasiado largo')
    .escape(),
    body('titulo')
    .trim()
    .notEmpty().withMessage('El título es requerido')
    .isLength({ max: 255 }).withMessage('Título demasiado largo')
    .escape(),
    body('autor_id')
    .notEmpty().withMessage('El autor es requerido')
    .isInt({ min: 1 }).withMessage('Autor inválido'),
    body('categoria_id')
    .notEmpty().withMessage('La categoría es requerida')
    .isInt({ min: 1 }).withMessage('Categoría inválida'),
    body('stock_total')
    .optional()
    .isInt({ min: 1 }).withMessage('El stock debe ser mayor a 0'),
    manejarErrores,
];

module.exports = { validarRegistro, validarLogin, validarLibro };