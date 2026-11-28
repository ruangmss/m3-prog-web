import { Router } from 'express';
import { pool } from '../database.js';
import { autenticar, exigirPapel } from '../middlewares/auth.js';

const router = Router();
const maiorIdVenda = 4_294_967_295; // Limite de INT UNSIGNED no MySQL.

router.get('/', autenticar, exigirPapel('vendedor', 'admin'), async (request, response) => {
  const { id, papel } = request.usuario;

  // Pega somente as vendas do vendedor
  if (papel === 'vendedor') {
    const [vendas] = await pool.execute(
      `SELECT id, cliente, valor, data, vendedor_id
       FROM vendas
       WHERE vendedor_id = ?
       ORDER BY data DESC, id DESC`,
      [id],
    );

    return response.json(vendas);
  }

  // Puxa todas as vendas, sendo admin
  const [vendas] = await pool.execute(
    `SELECT v.id, v.cliente, v.valor, v.data, v.vendedor_id, u.nome AS vendedor_nome
     FROM vendas AS v
     JOIN usuarios AS u ON u.id = v.vendedor_id
     ORDER BY v.data DESC, v.id DESC`,
  );

  return response.json(vendas);
});

router.get('/:id', autenticar, exigirPapel('admin'), async (request, response) => {
  const id = Number(request.params.id);

  if (!/^\d+$/.test(request.params.id) || id < 1 || id > maiorIdVenda) {
    return response.status(400).json({ mensagem: 'ID da venda inválido.' });
  }

  const [vendas] = await pool.execute(
    `SELECT v.id, v.cliente, v.valor, v.data, v.vendedor_id,
        u.nome AS vendedor_nome, u.email AS vendedor_email
     FROM vendas AS v
     JOIN usuarios AS u ON u.id = v.vendedor_id
     WHERE v.id = ?`,
    [id],
  );

  const venda = vendas[0];
  if (!venda) {
    return response.status(404).json({ mensagem: 'Venda não encontrada.' });
  }

  return response.json(venda);
});

export default router;
