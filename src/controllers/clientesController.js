const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const listar = async (req, res) => {
  const clientes = await prisma.cliente.findMany({
    where: { empresaId: req.empresa.id },
    orderBy: { nome: 'asc' }
  });
  res.json(clientes);
};

const criar = async (req, res) => {
  try {
    const { nome, telefone, email, nif, endereco } = req.body;
    if (!nome) return res.status(400).json({ erro: 'Nome obrigatório' });

    const cliente = await prisma.cliente.create({
      data: { empresaId: req.empresa.id, nome, telefone: telefone || '', email: email || '', nif: nif || '', endereco: endereco || '' }
    });
    res.status(201).json(cliente);
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao criar cliente' });
  }
};

const atualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const existe = await prisma.cliente.findFirst({ where: { id: Number(id), empresaId: req.empresa.id } });
    if (!existe) return res.status(404).json({ erro: 'Cliente não encontrado' });

    const cliente = await prisma.cliente.update({ where: { id: Number(id) }, data: req.body });
    res.json(cliente);
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao actualizar cliente' });
  }
};

const apagar = async (req, res) => {
  try {
    const { id } = req.params;
    const existe = await prisma.cliente.findFirst({ where: { id: Number(id), empresaId: req.empresa.id } });
    if (!existe) return res.status(404).json({ erro: 'Cliente não encontrado' });

    await prisma.cliente.delete({ where: { id: Number(id) } });
    res.json({ mensagem: 'Cliente eliminado' });
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao eliminar cliente' });
  }
};

module.exports = { listar, criar, atualizar, apagar };
