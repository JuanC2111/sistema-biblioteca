// backend/src/routes/prestamo.routes.js
const router             = require('express').Router();
const PrestamoController = require('../controllers/prestamo.controller');
const { verificarToken, soloAdmin } = require('../middlewares/auth.middleware');

router.get('/',          verificarToken, PrestamoController.getAll.bind(PrestamoController));
router.get('/activos',   verificarToken, PrestamoController.getActivos.bind(PrestamoController));
router.post('/',         verificarToken, PrestamoController.create.bind(PrestamoController));
router.put('/:id/devolver', verificarToken, PrestamoController.devolver.bind(PrestamoController));

module.exports = router;