const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@Digikap2024', 10);

  await prisma.empresa.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@digikap.ao' },
    update: {},
    create: {
      nome: 'Digikap Admin',
      email: process.env.ADMIN_EMAIL || 'admin@digikap.ao',
      passwordHash: adminHash,
      plano: 'anual',
      dataExpiracao: new Date('2099-12-31'),
      activo: true,
      role: 'admin',
    },
  });

  const empresaHash = await bcrypt.hash('123456', 10);
  const empresa = await prisma.empresa.upsert({
    where: { email: 'demo@digipme.ao' },
    update: {},
    create: {
      nome: 'Empresa Demo Lda.',
      email: 'demo@digipme.ao',
      passwordHash: empresaHash,
      plano: 'mensal',
      dataExpiracao: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      activo: true,
      role: 'empresa',
    },
  });

  await prisma.produto.createMany({
    data: [
      { empresaId: empresa.id, nome: 'Refrigerante 500ml', preco: 200, quantidade: 50, categoria: 'Bebidas' },
      { empresaId: empresa.id, nome: 'Água Mineral 1.5L', preco: 150, quantidade: 100, categoria: 'Bebidas' },
      { empresaId: empresa.id, nome: 'Pão de Forma', preco: 500, quantidade: 30, categoria: 'Alimentação' },
    ],
    skipDuplicates: true,
  });

  await prisma.cliente.createMany({
    data: [
      { empresaId: empresa.id, nome: 'João Silva', telefone: '923000001' },
      { empresaId: empresa.id, nome: 'Maria Santos', telefone: '923000002', email: 'maria@email.com' },
    ],
    skipDuplicates: true,
  });

  console.log('Seed concluído!');
  console.log('Admin:', process.env.ADMIN_EMAIL || 'admin@digikap.ao');
  console.log('Demo empresa: demo@digipme.ao / 123456');
}

main().catch(console.error).finally(() => prisma.$disconnect());
