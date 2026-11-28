<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { limparSessao, salvarSessao } from '../sessao.js';

const router = useRouter();
const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');
const email = ref('');
const senha = ref('');
const mensagem = ref('');
const enviando = ref(false);

async function entrar() {
  if (enviando.value) return;

  enviando.value = true;
  mensagem.value = '';

  try {
    const resposta = await fetch(`${apiUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, senha: senha.value }),
    });

    if (resposta.status === 401) limparSessao();

    const dados = await resposta.json();
    if (!resposta.ok) {
      mensagem.value = dados.mensagem ?? 'Não foi possível entrar.';
      return;
    }

    salvarSessao(dados);
    await router.replace('/vendas');
  } catch {
    mensagem.value = 'Não foi possível entrar. Tente novamente.';
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <section class="login">
    <h1>Login</h1>

    <form @submit.prevent="entrar">
      <label>
        E-mail
        <input v-model.trim="email" type="email" autocomplete="username" required />
      </label>

      <label>
        Senha
        <input v-model="senha" type="password" autocomplete="current-password" required />
      </label>

      <button type="submit" :disabled="enviando">
        {{ enviando ? 'Entrando…' : 'Entrar' }}
      </button>
    </form>

    <p v-if="mensagem" role="alert">{{ mensagem }}</p>
  </section>
</template>

<style scoped>
.login {
  display: grid;
  align-content: center;
  min-height: calc(100dvh - 16px); /* Desconta as margens padrão do body. */
  max-width: 24rem;
  margin: 0 auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
}

h1 {
  text-align: center;
}

form,
label {
  display: grid;
  gap: 0.5rem;
}

form {
  gap: 1rem;
}

input,
button {
  padding: 0.625rem;
  font: inherit;
}

button {
  border: 0;
  border-radius: 0.25rem;
  background: #17463b;
  color: white;
}

button:disabled {
  opacity: 0.7;
}
</style>
