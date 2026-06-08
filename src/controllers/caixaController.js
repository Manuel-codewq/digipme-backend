const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const hoje = async (req, res) => {
  const inicio = new Date(); inicio.setHours(0, 0, 0, 0);
  const fim = new Date(); fim.setHours(23, 59, 59, 999);

  const vendas = await prisma.venda.findMany({
    where: { empresaId: req.empresa.id, data: { gte: inicio, lte: fim } }
  });

  const caixa = await prisma.caixaDiaria.findFirst({
    where: { empresaId: req.empresa.id, data: { gte: inicio, lte: fim } }
  });

  const totalVendas = vendas.reduce((s, v) => s + v.total, 0);
  const numVendas = vendas.length;
  const ticketMedio = numVendas > 0 ? totalVendas / numVendas : 0;

  res.json({
    totalVendas,
    numVendas,
    ticketMedio,
    totalEntradas: caixa?.totalEntradas || 0,
    totalSaidas: caixa?.totalSaidas || 0,
    saldo: totalVendas + (caixa?.totalEntradas || 0) - (caixa?.totalSaidas || 0),
    vendas
  });
};

const entrada = async (req, res) => {
  try {
    const { valor, notas } = req.body;
    if (!valor || valor <= 0) return res.status(400).json({ erro: 'Valor inválido' });

    const inicio = new Date(); inicio.setHours(0, 0, 0, 0);
    const fim = new Date(); fim.setHours(23, 59, 59, 999);

    const caixa = await prisma.caixaDiaria.upsert({
      where: { id: (await prisma.caixaDiaria.findFirst({ where: { empresaId: req.empresa.id, data: { gte: inicio, lte: fim } } }))?.id || 0 },
      update: { totalEntradas: { increment: Number(valor) }, notas },
      create: { empresaId: req.empresa.id, totalEntradas: Number(valor), notas: notas || '' }
    });
    res.json(caixa);
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao registar entrada' });
  }
};

const saida = async (req, res) => {
  try {
    const { valor, notas } = req.body;
    if (!valor || valor <= 0) return res.status(400).json({ erro: 'Valor inválido' });

    const inicio = new Date(); inicio.setHours(0, 0, 0, 0);
    const fim = new Date(); fim.setHours(23, 59, 59, 999);

    const caixa = await prisma.caixaDiaria.upsert({
      where: { id: (await prisma.caixaDiaria.findFirst({ where: { empresaId: req.empresa.id, data: { gte: inicio, lte: fim } } }))?.id || 0 },
      update: { totalSaidas: { increment: Number(valor) }, notas },
      create: { empresaId: req.empresa.id, totalSaidas: Number(valor), notas: notas || '' }
    });
    res.json(caixa);
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao registar saída' });
  }
};

module.exports = { hoje, entrada, saida };
