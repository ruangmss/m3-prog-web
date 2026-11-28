const chave = 'sessao';

export function lerSessao() {
  try {
    const sessao = JSON.parse(sessionStorage.getItem(chave) ?? 'null');

    if (sessao?.token && ['vendedor', 'admin'].includes(sessao.usuario?.papel)) {
      return sessao;
    }
  } catch {
    return null;
  }

  return null;
}

export function salvarSessao({ token, usuario }) {
  sessionStorage.setItem(chave, JSON.stringify({ token, usuario }));
}

export function limparSessao() {
  sessionStorage.removeItem(chave);
}
