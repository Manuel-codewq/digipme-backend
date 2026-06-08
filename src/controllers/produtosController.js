const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const listar = async (req, res) => {
  const produtos = await prisma.produto.findMany({
    where: { empresaId: req.empresa.id },
    orderBy: { nome: 'asc' }
  });
  res.json(produtos);
};

const criar = async (req, res) => {
  try {
    const { nome, descricao, preco, quantidade, categoria } = req.body;
    if (!nome || preco == null) return res.status(400).json({ erro: 'Nome e preço obrigatórios' });

    const produto = await prisma.produto.create({
      data: { empresaId: req.empresa.id, nome, descricao: descricao || '', preco: Number(preco), quantidade: Number(quantidade) || 0, categoria: categoria || '' }
    });
    res.status(201).json(produto);
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao criar produto' });
  }
};

const atualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const existe = await prisma.produto.findFirst({ where: { id: Number(id), empresaId: req.empresa.id } });
    if (!existe) return res.status(404).json({ erro: 'Produto não encontrado' });

    const produto = await prisma.produto.update({
      where: { id: Number(id) },
      data: req.body
    });
    res.json(produto);
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao actualizar produto' });
  }
};

const apagar = async (req, res) => {
  try {
    const { id } = req.params;
    const existe = await prisma.produto.findFirst({ where: { id: Number(id), empresaId: req.empresa.id } });
    if (!existe) return res.status(404).json({ erro: 'Produto não encontrado' });

    await prisma.produto.delete({ where: { id: Number(id) } });
    res.json({ mensagem: 'Produto eliminado' });
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao eliminar produto' });
  }
};

module.exports = { listar, criar, atualizar, apagar };
