// backend/src/routes/usuario.routes.js
const router            = require('express').Router();
const UsuarioController = require('../controllers/usuario.controller');
const { verificarToken, soloAdmin } = require('../middlewares/auth.middleware');

router.get('/',    verificarToken, soloAdmin, UsuarioController.getAll.bind(UsuarioController));
router.get('/:id', verificarToken, soloAdmin, UsuarioController.getById.bind(UsuarioController));
router.put('/:id', verificarToken, soloAdmin, UsuarioController.update.bind(UsuarioController));
router.delete('/:id', verificarToken, soloAdmin, UsuarioController.delete.bind(UsuarioController));

module.exports = router;