const router = require('express').Router();
const c = require('../controllers/vendasController');
const { autenticar, verificarPlano } = require('../middleware/auth');

router.use(autenticar, verificarPlano);
router.get('/', c.listar);
router.get('/hoje', c.hoje);
router.post('/', c.criar);

module.exports = router;
