import jwt from 'jsonwebtoken';

export function autenticar(request, response, next) {
  const authorization = request.get('Authorization') ?? '';
  const token = authorization.match(/^Bearer +(\S+)$/i)?.[1];

  if (!token) {
    return response.status(401).json({ mensagem: 'Token de autenticação ausente ou inválido.' });
  }

  const mensagemInvalido = 'Token inválido ou expirado.';
  let dados;

  try {
    dados = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return response.status(401).json({ mensagem: mensagemInvalido });
  }

  const { id, papel } = dados ?? {};
  if (!Number.isSafeInteger(id) || id < 1 || typeof papel !== 'string') {
    return response.status(401).json({ mensagem: mensagemInvalido });
  }

  request.usuario = { id, papel };
  return next();
}

export function exigirPapel(...papeis) {
  return (request, response, next) => {
    if (!papeis.includes(request.usuario.papel)) {
      return response.status(403).json({ mensagem: 'Acesso negado.' });
    }

    return next();
  };
}
