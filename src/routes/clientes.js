const router = require('express').Router();
const c = require('../controllers/clientesController');
const { autenticar, verificarPlano } = require('../middleware/auth');

router.use(autenticar, verificarPlano);
router.get('/', c.listar);
router.post('/', c.criar);
router.put('/:id', c.atualizar);
router.delete('/:id', c.apagar);

module.exports = router;
