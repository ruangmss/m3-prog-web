<script setup>
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <h1>Lista de vendas</h1>
  <p v-if="route.query.acesso === 'negado'" role="alert">
    Acesso negado. Os detalhes da venda são exclusivos para administradores.
  </p>
</template>
