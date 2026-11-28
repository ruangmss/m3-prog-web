import { createRouter, createWebHistory } from 'vue-router';
import LoginView from './views/LoginView.vue';
import VendasView from './views/VendasView.vue';
import VendaDetalhesView from './views/VendaDetalhesView.vue';

export default createRouter({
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
  ],
});
