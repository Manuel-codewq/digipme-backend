const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const autenticar = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ erro: 'Token não fornecido' });

  try {
    const token = auth.split(' ')[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const empresa = await prisma.empresa.findUnique({ where: { id: payload.id } });
    if (!empresa || !empresa.activo) return res.status(401).json({ erro: 'Conta inactiva ou não encontrada' });
    req.empresa = empresa;
    next();
  } catch {
    res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
};

const verificarPlano = (req, res, next) => {
  const { plano, dataExpiracao, role } = req.empresa;
  if (role === 'admin') return next();
  if (!dataExpiracao || new Date() > new Date(dataExpiracao)) {
    return res.status(403).json({ erro: 'Plano expirado. Contacte a Digikap.', planoExpirado: true });
  }
  next();
};

const apenasAdmin = (req, res, next) => {
  if (req.empresa.role !== 'admin') return res.status(403).json({ erro: 'Acesso restrito a administradores' });
  next();
};

module.exports = { autenticar, verificarPlano, apenasAdmin };
