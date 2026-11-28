import bcrypt from 'bcrypt';
import { pool } from '../src/database.js';

const senhaDeTeste = 'VendasM3-2026';

const usuarios = [
  {
    nome: 'Administrador',
    email: 'admin@gestaovendas.test',
    papel: 'admin',
    vendas: [],
  },
  {
    nome: 'Ana Souza',
    email: 'ana@gestaovendas.test',
    papel: 'vendedor',
    vendas: [
      ['Loja Horizonte', '249.90', '2026-11-01'],
      ['Mercado Central', '580.00', '2026-11-03'],
      ['Papelaria Escolar', '125.50', '2026-11-05'],
      ['Café da Praça', '320.00', '2026-11-07'],
      ['Casa do Livro', '870.40', '2026-11-09'],
    ],
  },
  {
    nome: 'Bruno Lima',
    email: 'bruno@gestaovendas.test',
    papel: 'vendedor',
    vendas: [
      ['Padaria Avenida', '210.00', '2026-11-02'],
      ['Loja Estação', '445.80', '2026-11-04'],
      ['Mercado Vista Alegre', '930.00', '2026-11-06'],
      ['Bazar das Flores', '160.25', '2026-11-08'],
      ['Oficina Ponto Norte', '710.00', '2026-11-10'],
    ],
  },
];

async function popularBanco() {
  const conexao = await pool.getConnection();

  try {
    await conexao.beginTransaction();

    for (const { nome, email, papel, vendas } of usuarios) {
      const senhaHash = await bcrypt.hash(senhaDeTeste, 12);

      // Se o e-mail já existir, o MySQL devolve o ID do usuário existente no insertId e não gera um novo usuário
      const [resultado] = await conexao.execute(
        `INSERT INTO usuarios (nome, email, senha_hash, papel)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
        [(nome, email, senhaHash, papel)],
      );

      for (const [cliente, valor, data] of vendas) {
        const dadosVenda = [cliente, valor, data, resultado.insertId];
        const [vendasExistentes] = await conexao.execute(
          'SELECT id FROM vendas WHERE cliente = ? AND valor = ? AND data = ? AND vendedor_id = ? LIMIT 1',
          dadosVenda,
        );

        // Se não possui vendas, insere
        if (vendasExistentes.length === 0) {
          await conexao.execute(
            'INSERT INTO vendas (cliente, valor, data, vendedor_id) VALUES (?, ?, ?, ?)',
            dadosVenda,
          );
        }
      }
    }

    await conexao.commit();
  } catch (error) {
    await conexao.rollback();
    throw error;
  } finally {
    conexao.release();
  }
}

try {
  await popularBanco();
  console.log('Dados de teste prontos.');
} catch (error) {
  console.error('Erro ao popular o banco:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
