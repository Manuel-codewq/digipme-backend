const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const gerarToken = (empresa) => jwt.sign(
  { id: empresa.id, email: empresa.email, role: empresa.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

const register = async (req, res) => {
  try {
    const { nome, email, password } = req.body;
    if (!nome || !email || !password) return res.status(400).json({ erro: 'Campos obrigatórios em falta' });

    const existe = await prisma.empresa.findUnique({ where: { email } });
    if (existe) return res.status(409).json({ erro: 'Email já registado' });

    const passwordHash = await bcrypt.hash(password, 10);
    const dataExpiracao = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 dias trial

    const empresa = await prisma.empresa.create({
      data: { nome, email, passwordHash, plano: 'trial', dataExpiracao }
    });

    res.status(201).json({ token: gerarToken(empresa), empresa: { id: empresa.id, nome: empresa.nome, email: empresa.email, plano: empresa.plano } });
  } catch (e) {
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ erro: 'Email e password obrigatórios' });

    const empresa = await prisma.empresa.findUnique({ where: { email } });
    if (!empresa) return res.status(401).json({ erro: 'Credenciais inválidas' });
    if (!empresa.activo) return res.status(403).json({ erro: 'Conta desactivada. Contacte a Digikap.' });

    const ok = await bcrypt.compare(password, empresa.passwordHash);
    if (!ok) return res.status(401).json({ erro: 'Credenciais inválidas' });

    res.json({
      token: gerarToken(empresa),
      empresa: {
        id: empresa.id, nome: empresa.nome, email: empresa.email,
        plano: empresa.plano, dataExpiracao: empresa.dataExpiracao, role: empresa.role
      }
    });
  } catch (e) {
    res.status(500).json({ erro: 'Erro interno do servidor' });
  }
};

const verificarPlano = async (req, res) => {
  const { plano, dataExpiracao, role } = req.empresa;
  const activo = role === 'admin' || (dataExpiracao && new Date() <= new Date(dataExpiracao));
  res.json({ activo, plano, dataExpiracao });
};

module.exports = { register, login, verificarPlano };
