# Corretor de Redações — ENEM, UNESPAR e UEM

Aplicação web em **React + Vite + Tailwind CSS** com backend serverless para **Vercel (`/api`)** utilizando o SDK oficial `@google/genai` (`gemini-3.8-flash`) para corrigir redações seguindo rigorosamente os editais oficiais de:

- **ENEM**: 0 a 1000 pontos (C1–C5 em degraus de 40 pontos), 8 a 30 linhas (até 7 linhas autorais = nota zero; violação aos direitos humanos zera apenas a C5).
- **UNESPAR** (*Edital 039/2026 - Vestibular 2027*): 0 a 10 pontos (U1–U4, 2,5 cada; nota convertida `×100` com peso 3 na média final), 15 a 20 linhas rígidas, múltiplos gêneros e condições de produção.
- **UEM** (*CVU - Vestibular/PAS*): 0 a 120 pontos inteiros (M1–M4 divididos em Conteúdo e Forma, 30 pontos cada; eliminação abaixo de 24 pontos), 15 a 22 linhas descontando cópias, múltiplos gêneros e condições de produção.

Todas as regras das bancas ficam centralizadas em [`src/config/editais.json`](src/config/editais.json).

---

## Como rodar localmente

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar a chave da API (`.env.local`)

Crie um arquivo `.env.local` na raiz do projeto (baseado em `.env.example`):

```env
GEMINI_API_KEY=sua_chave_do_google_ai_studio_aqui
```

> **Importante:** `.env` e `.env.local` já estão listados no `.gitignore` e nunca devem ser enviados ao Git. A chave é lida exclusivamente no servidor (`process.env.GEMINI_API_KEY`) e nunca é exposta no bundle do frontend.

### 3. Iniciar o ambiente de desenvolvimento

```bash
npm run dev
```

O servidor local do Vite já inclui middleware para a rota `POST /api/corrigir`, permitindo testar o fluxo completo localmente sem configuração extra.

---

## Deploy na Vercel

1. Envie o repositório para o GitHub, GitLab ou Bitbucket e importe o projeto na [Vercel](https://vercel.com/).
2. A Vercel detectará automaticamente o framework **Vite** (`npm run build` → pasta `dist`) e a função serverless em **`api/corrigir.js`**.
3. No painel do projeto na Vercel, acesse **Settings → Environment Variables** e cadastre:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** sua chave gerada no Google AI Studio
   - **Environments:** Production, Preview (e Development, se desejar)
4. Faça o deploy (ou redeploy após adicionar a variável).

---

## Scripts disponíveis

- `npm run dev` — inicia o frontend e o middleware local de `/api/corrigir`.
- `npm run build` — gera o bundle de produção em `dist/`.
- `npm run preview` — pré-visualiza o build de produção localmente.
