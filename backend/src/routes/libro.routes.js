// backend/src/routes/libro.routes.js
const router          = require('express').Router();
const LibroController = require('../controllers/libro.controller');
const { verificarToken, soloAdmin } = require('../middlewares/auth.middleware');
const { validarLibro } = require('../middlewares/validacion.middleware');

router.get('/',         verificarToken, LibroController.getAll.bind(LibroController));
router.get('/buscar',   verificarToken, LibroController.buscar.bind(LibroController));
router.get('/:id',      verificarToken, LibroController.getById.bind(LibroController));
router.post('/',        verificarToken, soloAdmin, validarLibro, LibroController.create.bind(LibroController));
router.put('/:id',      verificarToken, soloAdmin, LibroController.update.bind(LibroController));
router.delete('/:id',   verificarToken, soloAdmin, LibroController.delete.bind(LibroController));

module.exports = router;