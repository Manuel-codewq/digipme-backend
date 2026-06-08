const router = require('express').Router();
const c = require('../controllers/adminController');
const { autenticar, apenasAdmin } = require('../middleware/auth');

router.use(autenticar, apenasAdmin);
router.get('/dashboard', c.dashboard);
router.get('/empresas', c.listarEmpresas);
router.get('/empresas/:id', c.detalheEmpresa);
router.put('/empresas/:id/plano', c.atualizarPlano);
router.patch('/empresas/:id/toggle', c.toggleActivo);

module.exports = router;
