<template>
  <section class="nao-encontrado">
    <h1>404 - Página não encontrada</h1>
    <p>Verifique se o endereço está correto.</p>
  </section>
</template>

<style scoped>
.nao-encontrado {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 1rem;
  box-sizing: border-box;
  min-height: calc(100dvh - 16px);
  max-width: 40rem;
  margin: 0 auto;
  padding: 2rem 1rem;
  font-family: system-ui, sans-serif;
  text-align: center;
}

h1,
p {
  margin: 0;
}

a {
  color: #17463b;
}
</style>
