const router = require('express').Router();
const { register, login, verificarPlano } = require('../controllers/authController');
const { autenticar } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/verificar-plano', autenticar, verificarPlano);

module.exports = router;
