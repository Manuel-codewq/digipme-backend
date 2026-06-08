# DigiPME Backend

## Pré-requisitos
- Node.js 18+
- PostgreSQL 14+

## Instalação

```bash
cd C:\DIGINET\DigiPME-Backend
npm install
```

## Configuração

```bash
copy .env.example .env
```
Edita o `.env` com as credenciais do teu PostgreSQL.

## Base de dados

```bash
npx prisma migrate dev --name init
npm run seed
```

## Iniciar servidor

```bash
npm run dev
```

O servidor arranca em `http://localhost:3000`

## Credenciais de teste

- **Admin:** admin@digikap.ao / Admin@Digikap2024
- **Demo empresa:** demo@digipme.ao / 123456

## Endpoints principais

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /auth/login | Login |
| POST | /auth/register | Registo |
| GET | /produtos | Listar produtos |
| POST | /vendas | Registar venda |
| GET | /caixa/hoje | Resumo do dia |
| GET | /admin/dashboard | Dashboard admin |
