const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

const dashboard = async (req, res) => {
  const total = await prisma.empresa.count({ where: { role: 'empresa' } });
  const activas = await prisma.empresa.count({ where: { role: 'empresa', activo: true, dataExpiracao: { gte: new Date() } } });
  const expiradas = await prisma.empresa.count({ where: { role: 'empresa', OR: [{ activo: false }, { dataExpiracao: { lt: new Date() } }] } });

  const inicioMes = new Date(); inicioMes.setDate(1); inicioMes.setHours(0, 0, 0, 0);
  const totalVendasMes = await prisma.venda.aggregate({ _sum: { total: true }, where: { criadoEm: { gte: inicioMes } } });

  const ultimos6Meses = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setMonth(d.getMonth() - i); d.setDate(1); d.setHours(0, 0, 0, 0);
    const fim = new Date(d); fim.setMonth(fim.getMonth() + 1);
    const count = await prisma.empresa.count({ where: { role: 'empresa', criadoEm: { gte: d, lt: fim } } });
    ultimos6Meses.push({ mes: d.toLocaleString('pt-PT', { month: 'short' }), count });
  }

  res.json({ total, activas, expiradas, receitaMes: totalVendasMes._sum.total || 0, crescimento: ultimos6Meses });
};

const listarEmpresas = async (req, res) => {
  const empresas = await prisma.empresa.findMany({
    where: { role: 'empresa' },
    select: { id: true, nome: true, email: true, plano: true, dataExpiracao: true, activo: true, criadoEm: true },
    orderBy: { criadoEm: 'desc' }
  });
  res.json(empresas);
};

const detalheEmpresa = async (req, res) => {
  const { id } = req.params;
  const empresa = await prisma.empresa.findUnique({
    where: { id: Number(id) },
    select: { id: true, nome: true, email: true, plano: true, dataExpiracao: true, activo: true, criadoEm: true }
  });
  if (!empresa) return res.status(404).json({ erro: 'Empresa não encontrada' });

  const numVendas = await prisma.venda.count({ where: { empresaId: Number(id) } });
  const numProdutos = await prisma.produto.count({ where: { empresaId: Number(id) } });
  const numClientes = await prisma.cliente.count({ where: { empresaId: Number(id) } });
  const totalFaturado = await prisma.venda.aggregate({ _sum: { total: true }, where: { empresaId: Number(id) } });

  res.json({ ...empresa, numVendas, numProdutos, numClientes, totalFaturado: totalFaturado._sum.total || 0 });
};

const atualizarPlano = async (req, res) => {
  try {
    const { id } = req.params;
    const { plano, dias, activo } = req.body;

    const dataExpiracao = new Date();
    dataExpiracao.setDate(dataExpiracao.getDate() + Number(dias || 30));

    const empresa = await prisma.empresa.update({
      where: { id: Number(id) },
      data: { plano, dataExpiracao, activo: activo !== undefined ? activo : true },
      select: { id: true, nome: true, plano: true, dataExpiracao: true, activo: true }
    });
    res.json(empresa);
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao actualizar plano' });
  }
};

const toggleActivo = async (req, res) => {
  const { id } = req.params;
  const empresa = await prisma.empresa.findUnique({ where: { id: Number(id) } });
  if (!empresa) return res.status(404).json({ erro: 'Empresa não encontrada' });
  const updated = await prisma.empresa.update({ where: { id: Number(id) }, data: { activo: !empresa.activo } });
  res.json({ activo: updated.activo });
};

module.exports = { dashboard, listarEmpresas, detalheEmpresa, atualizarPlano, toggleActivo };
