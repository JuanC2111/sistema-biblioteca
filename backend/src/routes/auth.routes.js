// backend/src/routes/auth.routes.js
const router         = require('express').Router();
const AuthController = require('../controllers/auth.controller');
const { validarLogin, validarRegistro } = require('../middlewares/validacion.middleware');

router.post('/registro', validarRegistro, AuthController.registro.bind(AuthController));
router.post('/login',    validarLogin,    AuthController.login.bind(AuthController));

module.exports = router;