const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const listar = async (req, res) => {
  const vendas = await prisma.venda.findMany({
    where: { empresaId: req.empresa.id },
    include: { itens: true },
    orderBy: { data: 'desc' }
  });
  res.json(vendas);
};

const hoje = async (req, res) => {
  const inicio = new Date(); inicio.setHours(0, 0, 0, 0);
  const fim = new Date(); fim.setHours(23, 59, 59, 999);

  const vendas = await prisma.venda.findMany({
    where: { empresaId: req.empresa.id, data: { gte: inicio, lte: fim } },
    include: { itens: true },
    orderBy: { data: 'desc' }
  });
  res.json(vendas);
};

const criar = async (req, res) => {
  try {
    const { clienteId, clienteNome, itens } = req.body;
    if (!itens?.length) return res.status(400).json({ erro: 'A venda deve ter pelo menos um item' });

    for (const item of itens) {
      const produto = await prisma.produto.findFirst({ where: { id: item.produtoId, empresaId: req.empresa.id } });
      if (!produto) return res.status(404).json({ erro: `Produto ${item.produtoId} não encontrado` });
      if (produto.quantidade < item.quantidade) return res.status(400).json({ erro: `Stock insuficiente para "${produto.nome}"` });
    }

    const total = itens.reduce((s, i) => s + i.precoUnitario * i.quantidade, 0);

    const venda = await prisma.$transaction(async (tx) => {
      const v = await tx.venda.create({
        data: {
          empresaId: req.empresa.id,
          clienteId: clienteId || null,
          clienteNome: clienteNome || 'Cliente Geral',
          total,
          itens: {
            create: itens.map(i => ({
              produtoId: i.produtoId,
              produtoNome: i.produtoNome,
              quantidade: i.quantidade,
              precoUnitario: i.precoUnitario
            }))
          }
        },
        include: { itens: true }
      });

      for (const item of itens) {
        await tx.produto.update({
          where: { id: item.produtoId },
          data: { quantidade: { decrement: item.quantidade } }
        });
      }
      return v;
    });

    res.status(201).json(venda);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao registar venda' });
  }
};

module.exports = { listar, hoje, criar };
