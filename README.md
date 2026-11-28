# Gestão de Vendas — Trabalho M3

Aplicação web de gestão de vendas com Vue 3 no frontend e Node.js, Express e MySQL no backend. Vendedores consultam suas próprias vendas. Administradores consultam todas as vendas e seus detalhes.

## Alunos

- Anderson Marques
- Ruan Gomes

## Configurar e iniciar o backend

Use Node.js 24 com npm e uma instância do MySQL 8 em execução. Os comandos abaixo são para PowerShell, na raiz do repositório.

1. Instale as dependências do backend.

   ```powershell
   npm.cmd ci --prefix backend
   ```

2. Se `backend/.env` ainda não existir, copie o arquivo de exemplo.

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

   Preencha `DB_HOST`, `DB_PORT`, `DB_USER` e `DB_PASSWORD` com os dados da conexão MySQL. Use `DB_NAME=gestao_vendas`, que é o nome criado pelo script SQL. Gere o valor de `JWT_SECRET` com o comando abaixo e cole a saída no `backend/.env`. Mantenha esse arquivo local.

   ```powershell
   node -p "require('node:crypto').randomBytes(32).toString('hex')"
   ```

   Por padrão, a API usa a porta `3000` e o CORS permite `http://localhost:5173`. Essas configurações ficam em `PORT` e `FRONTEND_ORIGIN`.

3. Crie o banco e as tabelas com [schema.sql](backend/database/schema.sql). Abra o arquivo no MySQL Workbench e execute o script inteiro com uma conta que tenha permissão para criar o banco e as tabelas. Se `mysql.exe` estiver no `PATH`, também é possível executar pelo terminal. Troque `root` pelo usuário do seu MySQL, se necessário.

   ```powershell
   mysql.exe -u root -p -e "source backend/database/schema.sql"
   ```

4. Carregue os usuários e as vendas de teste e inicie a API.

   ```powershell
   npm.cmd --prefix backend run db:seed
   npm.cmd --prefix backend run dev
   ```

   Por padrão, a API fica disponível em `http://localhost:3000`.

## Configurar e iniciar o frontend

Mantenha o backend rodando e abra outro terminal PowerShell na raiz do repositório.

1. Instale as dependências do frontend.

   ```powershell
   npm.cmd ci --prefix frontend
   ```

2. Se `frontend/.env` ainda não existir, copie o arquivo de exemplo.

   ```powershell
   Copy-Item frontend/.env.example frontend/.env
   ```

   A variável `VITE_API_URL` aponta para a API. O valor padrão é `http://localhost:3000`. Se mudar a porta do backend, atualize o valor em `frontend/.env` e reinicie o Vite.

3. Inicie o frontend e abra [http://localhost:5173](http://localhost:5173) no navegador.

   ```powershell
   npm.cmd --prefix frontend run dev
   ```

## Contas de teste

| E-mail | Senha | Papel |
| --- | --- | --- |
| `admin@gestaovendas.test` | `VendasM3-2026` | `admin` |
| `ana@gestaovendas.test` | `VendasM3-2026` | `vendedor` |
| `bruno@gestaovendas.test` | `VendasM3-2026` | `vendedor` |

O seed cria cinco vendas para Ana e cinco para Bruno em um banco vazio.

## Verificação manual no navegador

Com os dois servidores rodando e os dados do seed carregados, use as contas da tabela acima.

| Cenário | Ação | Resultado esperado |
| --- | --- | --- |
| Visitante | Abra `/vendas` em uma aba anônima. | O Vue redireciona para `/login`. |
| Credenciais inválidas | Tente entrar com o e-mail da Ana e uma senha incorreta. | O formulário exibe a mensagem de erro. |
| Vendedor | Entre como Ana e recarregue `/vendas`. | A sessão permanece na aba. A lista mostra somente as cinco vendas da Ana, sem links de detalhes. |
| Detalhes como vendedor | Com a sessão da Ana, abra `/vendas/1` diretamente. | O Vue volta para `/vendas` e mostra o aviso de acesso negado. |
| Administrador | Saia, entre como admin e clique em **Ver detalhes** em uma venda. | A lista mostra as dez vendas com os nomes dos vendedores. Os detalhes incluem os dados da venda e o nome e e-mail do responsável. |
| Venda inexistente | Com a sessão de admin, abra `/vendas/4294967295`. | A tela mostra **Venda não encontrada** e oferece um link para a lista. |
| Logout | Na listagem, clique em **Sair** e tente abrir `/vendas` de novo. | A sessão é apagada e o Vue retorna ao login. |
| Sessão expirada | Entre e recarregue `/vendas` depois de uma hora. | A API devolve `401`, a sessão é apagada e o Vue retorna ao login. |

## Testar a API

| Rota | Sem token | Vendedor | Admin |
| --- | --- | --- | --- |
| `POST /api/auth/login` | Pública | Pública | Pública |
| `GET /api/vendas` | `401` | Vendas próprias | Todas as vendas com o nome do vendedor |
| `GET /api/vendas/:id` | `401` | `403` | Dados da venda e nome e e-mail do vendedor |

O login recebe `email` e `senha` em JSON. Retorna `400` para campos ausentes, `401` para credenciais inválidas e `200` com `{ token, usuario }` no sucesso. O token expira em uma hora. Na rota de detalhes, um admin recebe `400` para ID inválido ou `404` se a venda não existir.

### Thunder Client

A [coleção de testes do Thunder Client](backend/tests/thunder-collection_gestao-vendas.json) contém 15 requisições. Antes de executar, carregue o seed e inicie a API em `http://localhost:3000`.

1. No VS Code, abra **Thunder Client → Collections → ⋯ → Import** e selecione o JSON da coleção.
2. Na aba **Env**, crie um ambiente chamado `M3 Local` e selecione **Set Active** no menu dele. Os testes salvam nesse ambiente os tokens e o ID de uma venda da Ana.
3. Execute a coleção inteira na ordem numerada. Para enviar as requisições uma por uma, siga a mesma ordem para que as variáveis estejam disponíveis quando forem usadas.

Os testes conferem o login com credenciais válidas e inválidas, a listagem por perfil e o acesso aos detalhes. Eles também verificam o `403` quando a vendedora tenta consultar uma venda própria, o `400` para um ID inválido e o `404` para uma venda inexistente.

### PowerShell

Com a API rodando, abra outro terminal e faça login como admin. O exemplo usa o token para listar as vendas e consultar a primeira da lista.

```powershell
$api = 'http://localhost:3000'
$credenciais = @{ email = 'admin@gestaovendas.test'; senha = 'VendasM3-2026' } | ConvertTo-Json
$login = Invoke-RestMethod -Method Post -Uri "$api/api/auth/login" -ContentType 'application/json' -Body $credenciais
$cabecalhos = @{ Authorization = "Bearer $($login.token)" }
$vendas = Invoke-RestMethod -Uri "$api/api/vendas" -Headers $cabecalhos
$vendas
Invoke-RestMethod -Uri "$api/api/vendas/$($vendas[0].id)" -Headers $cabecalhos
```

Repita o login com a conta da Ana e atualize `$cabecalhos` com o novo token. A listagem deve trazer apenas as cinco vendas dela, e a consulta de detalhes deve retornar `403`. Uma chamada sem o cabeçalho `Authorization` deve retornar `401` nas duas rotas protegidas.
