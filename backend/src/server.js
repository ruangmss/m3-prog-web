import cors from 'cors';
import express from 'express';
import authRouter from './routes/auth.js';
import vendasRouter from './routes/vendas.js';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173';

app.use(cors({ origin: [frontendOrigin] }));
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/vendas', vendasRouter);

app.use((error, _request, response, next) => {
  // Se a resposta já começou a sair, entrega o erro ao tratador, sem tentar lançar os erros abaixo nela, senão causaria conflito
  if (response.headersSent) {
    return next(error);
  }

  if (error.status >= 400 && error.status < 500) {
    return response.status(error.status).json({ mensagem: 'Requisição inválida.' });
  }

  return response.status(500).json({ mensagem: 'Erro interno do servidor.' });
});

app.listen(port, () => console.log(`API rodando na porta ${port}`));
