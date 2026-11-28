import { Router } from 'express';
import { pool } from '../database.js';
import { autenticar, exigirPapel } from '../middlewares/auth.js';

const router = Router();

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

export default router;
