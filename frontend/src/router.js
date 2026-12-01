import { createRouter, createWebHistory } from 'vue-router';
import { lerSessao } from './sessao.js';
import LoginView from './views/LoginView.vue';
import NaoEncontradoView from './views/NaoEncontradoView.vue';
import VendasView from './views/VendasView.vue';
import VendaDetalhesView from './views/VendaDetalhesView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', component: LoginView },
    {
      path: '/vendas',
      component: VendasView,
      meta: { papeis: ['vendedor', 'admin'] },
    },
    {
      path: '/vendas/:id',
      component: VendaDetalhesView,
      meta: { papeis: ['admin'] },
    },
    { path: '/:pathMatch(.*)*', component: NaoEncontradoView },
  ],
});

// Controla rotas públicas e privadas
router.beforeEach((to) => {
  const papeis = to.meta.papeis;
  if (!papeis) return;

  const sessao = lerSessao();
  if (!sessao) return '/login';

  // Se o usuário não tiver o 'papel', retorna para a listagem
  if (!papeis.includes(sessao.usuario.papel)) {
    return { path: '/vendas', query: { acesso: 'negado' } };
  }
});

export default router;
