# Backend de IA — Roblox AI Builder

O site atual é hospedado no GitHub Pages, que é estático e não pode guardar segredos com segurança. Por isso, a chave da IA **nunca deve ficar em index.html, builder.js ou no navegador**.

## O que foi preparado

- `worker/index.js`: API serverless que recebe a descrição do jogo e consulta o modelo de IA no servidor.
- `wrangler.toml`: configuração para publicar essa API como Cloudflare Worker.
- A chave fica no secret `OPENAI_API_KEY`, não no código público.

## O que ainda falta para ficar online

1. Criar/usar uma conta Cloudflare e criar um Worker chamado `roblox-ai-builder-api`.
2. Publicar o conteúdo de `worker/index.js` usando o painel da Cloudflare ou Wrangler.
3. Cadastrar `OPENAI_API_KEY` como secret do Worker. Não coloque essa chave no GitHub nem envie em conversas.
4. Definir a URL do Worker no frontend e ligar o formulário à rota `POST /api/ai/plan`.
5. Testar a resposta e tratar limites/custos do provedor.

A chave da API do provedor pode gerar cobranças conforme o uso e não está incluída neste repositório. Não há uma chave gratuita universal fornecida pelo GitHub.

## Limite Roblox

Esta API planeja e gera conteúdo Luau. Ela **não** cria nem publica uma experiência diretamente na conta Roblox. Para isso é necessário implementar OAuth/Open Cloud, cadastrar um aplicativo Roblox, configurar URLs de retorno e conceder as permissões corretas. A publicação também depende de um arquivo de experiência válido e dos recursos suportados pela API oficial. Nunca solicite senha, cookie ou token de sessão Roblox.

## Endpoint

`POST /api/ai/plan`

Corpo:
```json
{ "prompt": "Crie um jogo de sobrevivência em uma ilha, para celular..." }
```

Resposta:
```json
{ "result": "Plano e implementação sugerida pela IA..." }
```
