import bcrypt from 'bcrypt';
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../database.js';

const router = Router();

router.post('/login', async (request, response) => {
  const { email, senha } = request.body ?? {};

  if (typeof email !== 'string' || !email.trim() || typeof senha !== 'string' || !senha) {
    return response.status(400).json({ mensagem: 'E-mail e senha são obrigatórios.' });
  }

  const [usuarios] = await pool.execute(
    'SELECT id, nome, senha_hash, papel FROM usuarios WHERE email = ?',
    [email.trim()],
  );
  const usuario = usuarios[0];

  if (!usuario || !(await bcrypt.compare(senha, usuario.senha_hash))) {
    return response.status(401).json({ mensagem: 'E-mail ou senha inválidos.' });
  }

  const { id, nome, papel } = usuario;
  const token = jwt.sign({ id, papel }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });

  return response.status(200).json({ token, usuario: { id, nome, papel } });
});

export default router;
