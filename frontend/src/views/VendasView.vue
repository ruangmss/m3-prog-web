<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useApi } from '../api.js';
import { lerSessao, limparSessao } from '../sessao.js';

const route = useRoute();
const router = useRouter();
const requisitar = useApi();
const usuario = lerSessao()?.usuario;
const admin = usuario?.papel === 'admin';
const vendas = ref([]);
const carregando = ref(true);
const erro = ref('');
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dataBrasileira = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });

async function carregarVendas() {
  try {
    const resposta = await requisitar('/api/vendas');
    if (resposta.status === 401) return;

    const dados = await resposta.json();
    if (!resposta.ok) {
      erro.value = dados.mensagem ?? 'Não foi possível carregar as vendas.';
      return;
    }

    vendas.value = dados;
  } catch {
    erro.value = 'Não foi possível carregar as vendas.';
  } finally {
    carregando.value = false;
  }
}

function sair() {
  limparSessao();
  return router.replace('/login');
}

onMounted(carregarVendas);
</script>

<template>
  <section class="vendas">
    <header>
      <div>
        <h1>Lista de vendas</h1>
        <p>{{ usuario?.nome }} · {{ admin ? 'Administrador' : 'Vendedor' }}</p>
      </div>
      <button type="button" @click="sair">Sair</button>
    </header>

    <p v-if="route.query.acesso === 'negado'" role="alert">
      Acesso negado. Os detalhes da venda são exclusivos para administradores.
    </p>

    <p v-if="carregando" role="status">Carregando vendas…</p>
    <p v-else-if="erro" role="alert">{{ erro }}</p>
    <p v-else-if="vendas.length === 0">Nenhuma venda encontrada.</p>

    <div v-else class="tabela">
      <table aria-label="Vendas">
        <thead>
          <tr>
            <th scope="col">Cliente</th>
            <th scope="col">Valor</th>
            <th scope="col">Data</th>
            <th v-if="admin" scope="col">Vendedor</th>
            <th v-if="admin" scope="col">Detalhes</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="venda in vendas" :key="venda.id">
            <td>{{ venda.cliente }}</td>
            <td>{{ moeda.format(venda.valor) }}</td>
            <td>{{ dataBrasileira.format(new Date(venda.data)) }}</td>
            <td v-if="admin">{{ venda.vendedor_nome }}</td>
            <td v-if="admin">
              <RouterLink :to="`/vendas/${venda.id}`">Ver detalhes</RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.vendas {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: center;
  box-sizing: border-box;
  min-height: calc(100dvh - 16px); /* Desconta as margens padrão do body. */
  max-width: 60rem;
  margin: 0 auto;
  padding: 2rem 1rem;
  font-family: system-ui, sans-serif;
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

h1,
header p {
  margin: 0;
}

button {
  padding: 0.625rem 1rem;
  border: 0;
  border-radius: 0.25rem;
  background: #17463b;
  color: white;
  font: inherit;
  cursor: pointer;
}

.tabela {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  padding: 0.75rem;
  border-bottom: 1px solid #dce3e0;
}

th {
  background: #eef5f2;
}

a {
  color: #17463b;
}
</style>
