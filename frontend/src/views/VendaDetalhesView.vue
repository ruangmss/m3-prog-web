<script setup>
import { ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { useApi } from '../api.js';
import { formatarData, formatarMoeda } from '../formatacao.js';

const route = useRoute();
const requisitar = useApi();
const venda = ref(null);
const carregando = ref(true);
const erro = ref('');
const mensagemPadrao = 'Não foi possível carregar os detalhes da venda.';

async function carregarVenda(id, signal) {
  venda.value = null;
  carregando.value = true;
  erro.value = '';

  try {
    const resposta = await requisitar(`/api/vendas/${encodeURIComponent(id)}`, { signal });
    if (resposta.status === 401) return;

    const dados = await resposta.json();
    if (signal.aborted) return;

    if (!resposta.ok) {
      erro.value = dados.mensagem ?? mensagemPadrao;
      return;
    }

    venda.value = dados;
  } catch {
    if (!signal.aborted) erro.value = mensagemPadrao;
  } finally {
    if (!signal.aborted) carregando.value = false;
  }
}

watch(
  () => route.params.id,
  (id, _idAnterior, onCleanup) => {
    if (typeof id !== 'string') return;

    const controller = new AbortController();
    onCleanup(() => controller.abort());
    return carregarVenda(id, controller.signal);
  },
  { immediate: true },
);
</script>

<template>
  <section class="detalhes">
    <RouterLink to="/vendas">Voltar à lista de vendas</RouterLink>
    <h1>Detalhes da venda</h1>

    <p v-if="carregando" role="status">Carregando detalhes…</p>
    <p v-else-if="erro" role="alert">{{ erro }}</p>

    <dl v-else-if="venda">
      <div>
        <dt>Número da venda</dt>
        <dd>{{ venda.id }}</dd>
      </div>
      <div>
        <dt>Cliente</dt>
        <dd>{{ venda.cliente }}</dd>
      </div>
      <div>
        <dt>Valor</dt>
        <dd>{{ formatarMoeda(venda.valor) }}</dd>
      </div>
      <div>
        <dt>Data</dt>
        <dd>{{ formatarData(venda.data) }}</dd>
      </div>
      <div>
        <dt>Vendedor</dt>
        <dd>{{ venda.vendedor_nome }}</dd>
      </div>
      <div>
        <dt>E-mail do vendedor</dt>
        <dd>{{ venda.vendedor_email }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.detalhes {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: center;
  box-sizing: border-box;
  min-height: calc(100dvh - 16px); /* Desconta as margens padrão do body. */
  max-width: 40rem;
  margin: 0 auto;
  padding: 2rem 1rem;
  font-family: system-ui, sans-serif;
}

a {
  justify-self: start;
  color: #17463b;
}

dl {
  margin: 0;
}

dl > div {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid #dce3e0;
}

dt {
  font-weight: 600;
}

dd {
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
