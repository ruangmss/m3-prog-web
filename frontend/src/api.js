import { useRouter } from 'vue-router';
import { lerSessao, limparSessao } from './sessao.js';

const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

export function useApi() {
  const router = useRouter();

  return async function requisitar(caminho, { autenticada = true, ...opcoes } = {}) {
    const token = lerSessao()?.token;
    const headers = new Headers(opcoes.headers);

    if (autenticada && token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const resposta = await fetch(`${apiUrl}${caminho}`, { ...opcoes, headers });

    // Se o endpoint retornar não autenticado, limpa a seção atual e cai no login, removendo o token expirado/inválido
    if (resposta.status === 401 && lerSessao()?.token === token) {
      limparSessao();

      if (router.currentRoute.value.path !== '/login') {
        await router.replace('/login');
      }
    }

    return resposta;
  };
}
