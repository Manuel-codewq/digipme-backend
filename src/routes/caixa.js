const router = require('express').Router();
const c = require('../controllers/caixaController');
const { autenticar, verificarPlano } = require('../middleware/auth');

router.use(autenticar, verificarPlano);
router.get('/hoje', c.hoje);
router.post('/entrada', c.entrada);
router.post('/saida', c.saida);

module.exports = router;
